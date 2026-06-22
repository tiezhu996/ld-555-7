import { create } from 'zustand';
import { challengeDb } from '../db/challenge-db';
import { ChallengeStatus } from '../constants/enums';
import type { Challenge, ChallengeCreateInput } from '../types/challenge';
import { withFriendlyError } from '../utils/storage';

function generateId(): string {
  return `ch-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

interface ChallengeState {
  challenges: Challenge[];
  loading: boolean;
  loadChallenges: () => Promise<void>;
  createChallenge: (input: ChallengeCreateInput, issuerTeamId: string) => Promise<void>;
  acceptChallenge: (challengeId: string, acceptorTeamId: string) => Promise<void>;
  confirmChallenge: (challengeId: string) => Promise<void>;
  cancelChallenge: (challengeId: string) => Promise<void>;
  finishChallenge: (challengeId: string, winnerTeamId: string, score: string) => Promise<void>;
}

export const useChallengeStore = create<ChallengeState>((set, get) => ({
  challenges: [],
  loading: false,
  loadChallenges: async () => {
    set({ loading: true });
    try {
      const challenges = await withFriendlyError(() => challengeDb.getAll());
      set({ challenges, loading: false });
    } catch {
      set({ loading: false });
    }
  },
  createChallenge: async (input, issuerTeamId) => {
    const challenge: Challenge = {
      ...input,
      id: generateId(),
      issuerTeamId,
      acceptorTeamId: null,
      status: ChallengeStatus.PENDING,
      createdAt: new Date().toISOString(),
      confirmedAt: null,
      result: null,
    };
    const saved = await withFriendlyError(() => challengeDb.save(challenge));
    set((state) => ({ challenges: [...state.challenges, saved] }));
  },
  acceptChallenge: async (challengeId, acceptorTeamId) => {
    const challenge = get().challenges.find((c) => c.id === challengeId);
    if (!challenge) return;
    const updated: Challenge = {
      ...challenge,
      acceptorTeamId,
      status: ChallengeStatus.ACCEPTED,
    };
    const saved = await withFriendlyError(() => challengeDb.save(updated));
    set((state) => ({
      challenges: state.challenges.map((c) => (c.id === saved.id ? saved : c)) }));
  },
  confirmChallenge: async (challengeId) => {
    const challenge = get().challenges.find((c) => c.id === challengeId);
    if (!challenge) return;
    const updated: Challenge = {
      ...challenge,
      status: ChallengeStatus.CONFIRMED,
      confirmedAt: new Date().toISOString(),
    };
    const saved = await withFriendlyError(() => challengeDb.save(updated));
    set((state) => ({
      challenges: state.challenges.map((c) => (c.id === saved.id ? saved : c)) }));
  },
  cancelChallenge: async (challengeId) => {
    const challenge = get().challenges.find((c) => c.id === challengeId);
    if (!challenge) return;
    const updated: Challenge = {
      ...challenge,
      status: ChallengeStatus.CANCELLED,
    };
    const saved = await withFriendlyError(() => challengeDb.save(updated));
    set((state) => ({
      challenges: state.challenges.map((c) => (c.id === saved.id ? saved : c)) }));
  },
  finishChallenge: async (challengeId, winnerTeamId, score) => {
    const challenge = get().challenges.find((c) => c.id === challengeId);
    if (!challenge) return;
    const updated: Challenge = {
      ...challenge,
      status: ChallengeStatus.FINISHED,
      result: { winnerTeamId, score },
    };
    const saved = await withFriendlyError(() => challengeDb.save(updated));
    set((state) => ({
      challenges: state.challenges.map((c) => (c.id === saved.id ? saved : c)) }));
  },
}));
