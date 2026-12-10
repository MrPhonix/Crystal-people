import { currentUser } from '@/lib/session';
import { db, reviewsFor } from '@/lib/db';
import { EMPLOYEES } from '@/lib/users';
import { DIMENSIONS, isScore } from '@/lib/scores';
import { recentMonths } from '@/lib/months';

// Managers see every review; employees only ever see their own.
export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ error: 'Not signed in' }, { status: 401 });
  try {
    return Response.json(await reviewsFor(user.role === 'manager' ? null : user.id));
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'Could not load reviews' }, { status: 500 });
  }
}

export async function POST(req) {
  const user = await currentUser();
  if (user?.role !== 'manager') return Response.json({ error: 'Managers only' }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const comment = String(body.comment || '').trim();
  if (!EMPLOYEES.some((e) => e.id === body.employee_id)) return Response.json({ error: 'Unknown employee' }, { status: 400 });
  if (!recentMonths().includes(body.month)) return Response.json({ error: 'Invalid month' }, { status: 400 });
  if (!DIMENSIONS.every((d) => isScore(body[d.key]))) return Response.json({ error: 'Score all three areas from 1 to 5' }, { status: 400 });
  if (comment.length < 10 || comment.length > 1000) return Response.json({ error: 'Comment must be 10 to 1000 characters' }, { status: 400 });

  const row = { employee_id: body.employee_id, month: body.month, comment, updated_at: new Date().toISOString() };
  for (const d of DIMENSIONS) row[d.key] = body[d.key];

  // One row per employee per month: submitting again updates it.
  const { error } = await db().from('reviews').upsert(row, { onConflict: 'employee_id,month' });
  if (error) {
    console.error(error);
    return Response.json({ error: 'Could not save review' }, { status: 500 });
  }
  return Response.json({ ok: true });
}
