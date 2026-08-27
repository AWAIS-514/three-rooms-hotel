import jwt from 'jsonwebtoken';
import { config } from '../config.ts';
import { unauthorized } from '../http/errors.ts';
import type { AdminTokenClaims } from '../types.ts';

const SESSION_DURATION = '12h';
const JWT_ALGORITHM = 'HS256';

export function signSession(claims: AdminTokenClaims): string {
  return jwt.sign(claims, config.jwtSecret, {
    algorithm: JWT_ALGORITHM,
    expiresIn: SESSION_DURATION,
  });
}

export function verifySession(token: string): AdminTokenClaims {
  try {
    const decoded = jwt.verify(token, config.jwtSecret, { algorithms: [JWT_ALGORITHM] });
    if (
      typeof decoded === 'object' &&
      typeof decoded.sub === 'number' &&
      typeof decoded.email === 'string'
    ) {
      return { sub: decoded.sub, email: decoded.email };
    }
    throw new Error('malformed token payload');
  } catch {
    throw unauthorized('Invalid or expired session');
  }
}
