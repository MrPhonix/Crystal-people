'use client';
import { useState } from 'react';
import { EMPLOYEES, MANAGER, PASSWORD } from '@/lib/users';
import { api } from './ui';

export default function Login() {
  const [id, setId] = useState(MANAGER.id);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const { role } = await api('/api/login', { id, password });
      window.location.href = `/${role}`;
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="login">
      <form className="card" onSubmit={submit}>
        <h1>Crystal People</h1>
        <p className="muted">Monthly performance check-ins</p>
        <label>User
          <select value={id} onChange={(e) => setId(e.target.value)}>
            <option value={MANAGER.id}>{MANAGER.name}</option>
            {EMPLOYEES.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>
        <label>Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Log in</button>
        <p className="muted">Demo password for every user: <code>{PASSWORD}</code></p>
      </form>
    </main>
  );
}
