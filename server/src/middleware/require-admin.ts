import type { RequestHandler } from 'express';
import { verifySession } from '../utils/token.ts';
import { unauthorized } from '../http/errors.ts';

export const requireAdmin: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : null;
  if (!token) {
    next(unauthorized('Missing admin session'));
    return;
  }
  try {
    req.admin = verifySession(token);
    next();
  } catch (err) {
    next(err);
  }
};
