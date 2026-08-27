import { randomBytes } from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'.split('');
const CODE_LENGTH = 6;

export function generateReference(): string {
  let code = '';
  for (const byte of randomBytes(CODE_LENGTH)) {
    const char = ALPHABET.at(byte % ALPHABET.length);
    if (char === undefined) throw new Error('reference alphabet index out of range');
    code += char;
  }
  return `HTL-${code}`;
}
