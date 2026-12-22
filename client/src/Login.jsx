import { useState } from 'react';
import { api } from './api.js';

export default function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    setBusy(true);
    setError('');
    try { onLogin(await api(`/auth/${isNew ? 'register' : 'login'}`, 'POST', form)); }
    catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <div className="auth">
      <aside>
        <div className="brand">HelpDesk Lite</div>
        <h1>IT support requests, tracked from report to resolution.</h1>
      </aside>
      <main>
        <form onSubmit={submit}>
          <h2>{isNew ? 'Create your account' : 'Log in'}</h2>
          {isNew && <label>Full name<input name="name" autoComplete="name" required /></label>}
          <label>Work email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" minLength="8" autoComplete={isNew ? 'new-password' : 'current-password'} required /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Create account' : 'Log in'}</button>
          <button type="button" className="link" onClick={() => { setIsNew(!isNew); setError(''); }}>
            {isNew ? 'I already have an account' : 'Create a new account'}
          </button>
        </form>
      </main>
    </div>
  );
}
