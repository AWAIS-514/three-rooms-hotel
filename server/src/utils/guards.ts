import type { DatabaseError } from 'pg';
import type { PartySize } from '../types.ts';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isPartySize(value: number): value is PartySize {
  return value === 1 || value === 2;
}

export function isRating(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 5;
}

export function isDatabaseError(err: unknown): err is DatabaseError {
  return err instanceof Error && 'code' in err;
}
