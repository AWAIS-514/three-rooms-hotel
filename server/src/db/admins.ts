import bcrypt from 'bcryptjs';
import { pool } from './pool.ts';
import type { AdminUserRow } from '../types.ts';

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<{ id: number; email: string } | null> {
  const { rows } = await pool.query<AdminUserRow>('SELECT * FROM admin_users WHERE email = $1', [
    email.toLowerCase(),
  ]);
  const admin = rows[0];
  if (!admin || !(await bcrypt.compare(password, admin.password_hash))) return null;
  return { id: admin.id, email: admin.email };
}
