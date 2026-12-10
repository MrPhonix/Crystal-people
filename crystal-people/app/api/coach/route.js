import { currentUser } from '@/lib/session';
import { reviewsFor } from '@/lib/db';
import { askJSON } from '@/lib/ai';
import { DIMENSIONS, isScore } from '@/lib/scores';

const SYSTEM = `You help a manager check a monthly performance review before submitting it.
Scores are 1 (poor) to 5 (excellent) for output_quality, attendance and teamwork.
Check:
1. mismatches: places where the comment contradicts a score. Only real contradictions.
2. missing: what makes the comment vague (no concrete example, no next step, a low score left unexplained).
3. rewrite: a clearer comment of at most 70 words, based ONLY on facts in the draft and scores. Never invent events, projects or numbers; where an example is needed write [add example].
Return {"verdict":"ready"|"needs_work","mismatches":[string],"missing":[string],"rewrite":string}.`;

export async function POST(req) {
  const user = await currentUser();
  if (user?.role !== 'manager') return Response.json({ error: 'Managers only' }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const comment = String(body.comment || '').trim().slice(0, 1000);
  if (!comment || !DIMENSIONS.every((d) => isScore(body[d.key]))) {
    return Response.json({ error: 'Add all scores and a draft comment first' }, { status: 400 });
  }

  try {
    const previous = (await reviewsFor(String(body.employee_id))).find((r) => r.month < body.month);
    // No names are sent to the AI provider.
    const out = await askJSON(SYSTEM, {
      draft: { ...Object.fromEntries(DIMENSIONS.map((d) => [d.key, body[d.key]])), comment },
      previous_review: previous
        ? { ...Object.fromEntries(DIMENSIONS.map((d) => [d.key, previous[d.key]])), comment: previous.comment }
        : null,
    });
    const list = (v) => (Array.isArray(v) ? v.map(String).slice(0, 4) : []);
    return Response.json({
      verdict: out.verdict === 'ready' ? 'ready' : 'needs_work',
      mismatches: list(out.mismatches),
      missing: list(out.missing),
      rewrite: String(out.rewrite || ''),
    });
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'AI check is unavailable. You can still submit the review.' }, { status: 502 });
  }
}
