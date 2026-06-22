import { useEffect } from 'react';
import { useChallengeStore } from '../stores/challengeStore';

export function useChallenge() {
  const challenges = useChallengeStore((state) => state.challenges);
  const loading = useChallengeStore((state) => state.loading);
  const loadChallenges = useChallengeStore((state) => state.loadChallenges);
  const createChallenge = useChallengeStore((state) => state.createChallenge);
  const acceptChallenge = useChallengeStore((state) => state.acceptChallenge);
  const confirmChallenge = useChallengeStore((state) => state.confirmChallenge);
  const cancelChallenge = useChallengeStore((state) => state.cancelChallenge);
  const finishChallenge = useChallengeStore((state) => state.finishChallenge);

  useEffect(() => {
    if (challenges.length === 0) void loadChallenges();
  }, [loadChallenges, challenges.length]);

  return {
    challenges,
    loading,
    loadChallenges,
    createChallenge,
    acceptChallenge,
    confirmChallenge,
    cancelChallenge,
    finishChallenge,
  };
}
