import type { Challenge } from '../types/challenge';
import { deleteRecord, getAllRecords, putManyRecords, putRecord } from './index';

export const challengeDb = {
  getAll: () => getAllRecords<Challenge>('challenges'),
  save: (challenge: Challenge) => putRecord('challenges', challenge),
  saveMany: (challenges: Challenge[]) => putManyRecords('challenges', challenges),
  remove: (id: string) => deleteRecord('challenges', id),
};
