import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ApiError } from './errors.ts';
import type { ErrorResponse } from '../types.ts';

function isJsonParseError(err: unknown): boolean {
  if (err instanceof SyntaxError && 'body' in err) return true;
  return (
    typeof err === 'object' && err !== null && 'type' in err && err.type === 'entity.parse.failed'
  );
}

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'Not found' } satisfies ErrorResponse);
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    res
      .status(err.status)
      .json({ error: err.message, details: err.details } satisfies ErrorResponse);
    return;
  }
  if (isJsonParseError(err)) {
    res.status(400).json({ error: 'Invalid JSON body' } satisfies ErrorResponse);
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' } satisfies ErrorResponse);
};
