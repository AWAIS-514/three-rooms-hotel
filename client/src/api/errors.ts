import type { ApiError } from './types.ts';

export function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : 'Something went wrong';
}

export function statusOf(err: unknown): number | undefined {
  return err instanceof Error ? (err as ApiError).status : undefined;
}
