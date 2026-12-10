import { findUser, PASSWORD } from '@/lib/users';
import { startSession } from '@/lib/session';

export async function POST(req) {
  const { id, password } = await req.json().catch(() => ({}));
  const user = findUser(id);
  if (!user || password !== PASSWORD) return Response.json({ error: 'Wrong user or password' }, { status: 401 });
  await startSession(user.id);
  return Response.json({ role: user.role });
}
