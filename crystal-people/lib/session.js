// Signed cookie so one employee cannot read another's reviews by editing the browser.
import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { findUser } from './users';

const secret = () => {
  if (!process.env.SESSION_SECRET) throw new Error('SESSION_SECRET is not set');
  return process.env.SESSION_SECRET;
};
const sign = (id) => crypto.createHmac('sha256', secret()).update(id).digest('hex');

export async function startSession(id) {
  (await cookies()).set('session', `${id}.${sign(id)}`, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 8,
  });
}

export async function endSession() {
  (await cookies()).delete('session');
}

export async function currentUser() {
  const [id, sig] = ((await cookies()).get('session')?.value || '').split('.');
  if (!id || !sig) return null;
  const expected = sign(id);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return findUser(id) || null;
}
