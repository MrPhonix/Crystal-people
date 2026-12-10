'use client';
import { useState } from 'react';
import { DIMENSIONS, average } from '@/lib/scores';
import { monthLabel } from '@/lib/months';

export async function api(path, body) {
  const res = await fetch(path, body === undefined ? undefined : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

export function Header({ name }) {
  async function logout() {
    await api('/api/logout', {});
    window.location.href = '/';
  }
  return (
    <header>
      <strong>Crystal People</strong>
      <span>{name} <button className="link" onClick={logout}>Log out</button></span>
    </header>
  );
}

export function Timeline({ reviews }) {
  if (!reviews.length) return <p className="muted">No reviews yet.</p>;
  return (
    <ol className="timeline">
      {reviews.map((r, i) => {
        const prev = reviews[i + 1];
        const diff = prev ? average(r) - average(prev) : 0;
        return (
          <li key={r.month}>
            <div className="row">
              <h3>{monthLabel(r.month)}</h3>
              <span className="avg">
                {average(r).toFixed(1)} / 5
                {diff !== 0 && <em className={diff > 0 ? 'up' : 'down'}> {diff > 0 ? '▲' : '▼'} {Math.abs(diff).toFixed(1)}</em>}
              </span>
            </div>
            <div className="chips">
              {DIMENSIONS.map((d) => <span key={d.key} className={`chip s${r[d.key]}`}>{d.label}: {r[d.key]}</span>)}
            </div>
            <p>{r.comment}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function TrendSummary({ employeeId }) {
  const [state, setState] = useState({});
  async function run() {
    setState({ loading: true });
    try {
      setState({ data: await api('/api/summary', { employee_id: employeeId }) });
    } catch (e) {
      setState({ error: e.message });
    }
  }
  return (
    <section className="card ai">
      <div className="row">
        <h2>Trend and next steps</h2>
        <button onClick={run} disabled={state.loading}>{state.loading ? 'Thinking…' : 'Summarise with AI'}</button>
      </div>
      {state.error && <p className="error">{state.error}</p>}
      {state.data && (
        <>
          <p>{state.data.summary}</p>
          <ul>{state.data.actions.map((a) => <li key={a}>{a}</li>)}</ul>
          <p className="muted">AI-generated from the last {state.data.months} reviews. Check it against the timeline.</p>
        </>
      )}
    </section>
  );
}
