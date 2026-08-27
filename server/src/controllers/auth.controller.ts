import type { Request, Response } from 'express';
import { verifyAdminCredentials } from '../db/admins.ts';
import { badRequest, unauthorized } from '../http/errors.ts';
import { body, prop } from '../http/request.ts';
import { signSession } from '../utils/token.ts';
import type { MeResponse } from '../types.ts';

export async function postLogin(req: Request, res: Response): Promise<void> {
  const { email, password } = parseCredentials(body(req));

  const admin = await verifyAdminCredentials(email, password);
  if (!admin) throw unauthorized('Invalid email or password');

  const token = signSession({ sub: admin.id, email: admin.email });
  res.json({ token, email: admin.email });
}

export function getMe(req: Request, res: Response): void {
  if (!req.admin) throw unauthorized('Missing admin session');
  res.json({ email: req.admin.email } satisfies MeResponse);
}

function parseCredentials(payload: unknown): { email: string; password: string } {
  const email = prop(payload, 'email');
  const password = prop(payload, 'password');
  if (typeof email !== 'string' || !email || typeof password !== 'string' || !password) {
    throw badRequest('email and password are required');
  }
  return { email, password };
}
