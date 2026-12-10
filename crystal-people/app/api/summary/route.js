import { currentUser } from '@/lib/session';
import { reviewsFor } from '@/lib/db';
import { askJSON } from '@/lib/ai';
import { EMPLOYEES } from '@/lib/users';
import { DIMENSIONS, average } from '@/lib/scores';

const SYSTEM = `You explain an employee's recent monthly reviews in plain, supportive, honest English.
Scores are 1 to 5. "change" is latest minus oldest, already calculated: use it, do not recalculate.
Use only the data given. Do not mention salary, promotion or termination.
Return {"summary":string (max 60 words),"actions":[string] (exactly 3 concrete actions for next month, tied to the lowest areas or manager comments)}.
Write the summary addressed to the reader named in "audience".`;

export async function POST(req) {
  const user = await currentUser();
  if (!user) return Response.json({ error: 'Not signed in' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const id = user.role === 'manager' ? String(body.employee_id) : user.id;
  if (!EMPLOYEES.some((e) => e.id === id)) return Response.json({ error: 'Unknown employee' }, { status: 400 });

  try {
    const last = (await reviewsFor(id)).slice(0, 3).reverse();
    if (last.length < 2) return Response.json({ error: 'At least two reviews are needed to describe a trend' }, { status: 400 });

    const first = last[0];
    const latest = last[last.length - 1];
    const out = await askJSON(SYSTEM, {
      audience: user.role === 'manager' ? 'the manager (refer to "this employee")' : 'the employee (use "you")',
      reviews: last.map((r) => ({
        month: r.month,
        ...Object.fromEntries(DIMENSIONS.map((d) => [d.key, r[d.key]])),
        average: Number(average(r).toFixed(2)),
        comment: r.comment,
      })),
      change: Object.fromEntries(DIMENSIONS.map((d) => [d.key, latest[d.key] - first[d.key]])),
    });
    return Response.json({
      summary: String(out.summary || ''),
      actions: Array.isArray(out.actions) ? out.actions.map(String).slice(0, 3) : [],
      months: last.length,
    });
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'AI summary is unavailable right now. Please try again.' }, { status: 502 });
  }
}
