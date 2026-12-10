'use client';
import { useEffect, useState } from 'react';
import { api, Header, Timeline, TrendSummary } from '../ui';

export default function EmployeeView({ name }) {
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/api/reviews').then(setReviews).catch((e) => setError(e.message)); }, []);

  return (
    <>
      <Header name={name} />
      <main>
        {error && <p className="error">{error}</p>}
        {!reviews && !error && <p>Loading…</p>}
        {reviews && (
          <>
            <TrendSummary />
            <section className="card">
              <h2>Your review history</h2>
              <Timeline reviews={reviews} />
            </section>
          </>
        )}
      </main>
    </>
  );
}
