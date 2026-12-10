'use client';
import { useEffect, useState } from 'react';
import { EMPLOYEES } from '@/lib/users';
import { DIMENSIONS } from '@/lib/scores';
import { monthLabel } from '@/lib/months';
import { api, Header, Timeline, TrendSummary } from '../ui';

const blank = { output_quality: 0, attendance: 0, teamwork: 0, comment: '' };

export default function ManagerView({ name, thisMonth, months }) {
  const [reviews, setReviews] = useState(null);
  const [month, setMonth] = useState(thisMonth);
  const [employeeId, setEmployeeId] = useState(EMPLOYEES[0].id);
  const [form, setForm] = useState(blank);
  const [coach, setCoach] = useState(null);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState(null);

  const load = () => api('/api/reviews').then(setReviews).catch((e) => setMessage({ error: e.message }));
  useEffect(() => { load(); }, []);

  const existing = reviews?.find((r) => r.employee_id === employeeId && r.month === month);

  // Prefill when a saved review exists for this person and month.
  useEffect(() => {
    setForm(existing
      ? Object.fromEntries(Object.keys(blank).map((k) => [k, existing[k]]))
      : blank);
    setCoach(null);
  }, [employeeId, month, existing?.updated_at]);

  const change = (patch) => { setForm((f) => ({ ...f, ...patch })); setCoach(null); setMessage(null); };
  const complete = DIMENSIONS.every((d) => form[d.key]) && form.comment.trim().length >= 10;
  const payload = { employee_id: employeeId, month, ...form };

  async function check() {
    setBusy('coach'); setMessage(null);
    try { setCoach(await api('/api/coach', payload)); } catch (e) { setMessage({ error: e.message }); }
    setBusy('');
  }

  async function submit(e) {
    e.preventDefault();
    setBusy('save'); setMessage(null);
    try {
      await api('/api/reviews', payload);
      await load();
      setMessage({ ok: existing ? 'Review updated.' : 'Review submitted.' });
    } catch (err) {
      setMessage({ error: err.message });
    }
    setBusy('');
  }

  if (!reviews) return <><Header name={name} /><main>{message?.error ? <p className="error">{message.error}</p> : <p>Loading…</p>}</main></>;

  const done = new Set(reviews.filter((r) => r.month === month).map((r) => r.employee_id));
  const selected = EMPLOYEES.find((e) => e.id === employeeId);

  return (
    <>
      <Header name={name} />
      <main className="split">
        <aside className="card">
          <label>Review month
            <select value={month} onChange={(e) => { setMonth(e.target.value); setMessage(null); }}>
              {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
            </select>
          </label>
          <p><strong>{done.size} of {EMPLOYEES.length}</strong> reviewed, {EMPLOYEES.length - done.size} pending</p>
          <ul className="team">
            {[...EMPLOYEES].sort((a, b) => done.has(a.id) - done.has(b.id)).map((e) => (
              <li key={e.id}>
                <button className={e.id === employeeId ? 'active' : ''} onClick={() => { setEmployeeId(e.id); setMessage(null); }}>
                  <span>{e.name}</span>
                  <small className={done.has(e.id) ? 'up' : 'down'}>{done.has(e.id) ? 'Done' : 'Pending'}</small>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div>
          <form className="card" onSubmit={submit}>
            <h2>{selected.name}: {monthLabel(month)}</h2>
            {DIMENSIONS.map((d) => (
              <fieldset key={d.key}>
                <legend>{d.label}</legend>
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className={`score ${form[d.key] === n ? 'on' : ''}`}>
                    <input type="radio" name={d.key} checked={form[d.key] === n} onChange={() => change({ [d.key]: n })} />
                    {n}
                  </label>
                ))}
              </fieldset>
            ))}
            <label>Comment
              <textarea rows={4} maxLength={1000} value={form.comment} onChange={(e) => change({ comment: e.target.value })}
                placeholder="What went well, what to improve, with an example" />
            </label>
            <div className="actions">
              <button type="button" className="secondary" onClick={check} disabled={!complete || busy !== ''}>
                {busy === 'coach' ? 'Checking…' : 'Check with AI'}
              </button>
              <button type="submit" disabled={!complete || busy !== ''}>
                {busy === 'save' ? 'Saving…' : existing ? 'Update review' : 'Submit review'}
              </button>
            </div>
            {message?.ok && <p className="up">{message.ok}</p>}
            {message?.error && <p className="error">{message.error}</p>}

            {coach && (
              <div className="coach">
                <strong>{coach.verdict === 'ready' ? 'Looks ready to submit' : 'Worth another look'}</strong>
                {coach.mismatches.length > 0 && <><h4>Score and comment disagree</h4><ul>{coach.mismatches.map((x) => <li key={x}>{x}</li>)}</ul></>}
                {coach.missing.length > 0 && <><h4>Make it more specific</h4><ul>{coach.missing.map((x) => <li key={x}>{x}</li>)}</ul></>}
                {coach.rewrite && (
                  <>
                    <h4>Suggested wording</h4>
                    <p>{coach.rewrite}</p>
                    <button type="button" className="secondary" onClick={() => change({ comment: coach.rewrite })}>Use this, then edit</button>
                  </>
                )}
              </div>
            )}
          </form>

          <TrendSummary key={employeeId} employeeId={employeeId} />
          <section className="card">
            <h2>History</h2>
            <Timeline reviews={reviews.filter((r) => r.employee_id === employeeId)} />
          </section>
        </div>
      </main>
    </>
  );
}
