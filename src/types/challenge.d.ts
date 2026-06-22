import type { GameTitle, ChallengeStatus } from '../constants/enums';

export interface Challenge {
  id: string;
  title: string;
  game: GameTitle;
  issuerTeamId: string;
  acceptorTeamId: string | null;
  status: ChallengeStatus;
  description: string;
  reward: string;
  preferredTime: string;
  createdAt: string;
  confirmedAt: string | null;
  result: {
    winnerTeamId: string;
    score: string;
  } | null;
}

export type ChallengeCreateInput = Omit<Challenge, 'id' | 'acceptorTeamId' | 'status' | 'createdAt' | 'confirmedAt' | 'result'>;
