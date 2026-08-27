import type { JSX } from 'react';
import { Link } from 'react-router-dom';
import { Message } from '../../../components/Message/index.tsx';
import { useLogin } from './useLogin.ts';

export function LoginScreen(): JSX.Element {
  const { email, password, error, busy, setEmail, setPassword, submit } = useLogin();

  return (
    <div className="container login-page">
      <h1>Staff login</h1>
      <Message error={error} />
      <form
        className="card"
        onSubmit={(e) => {
          void submit(e);
        }}
      >
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
          }}
          required
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
          }}
          required
        />
        <div className="form-actions">
          <button disabled={busy} className="full-width">
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </form>
      <p className="small muted">
        Seeded accounts: awais@hotel.test / ahmad@hotel — password <code>password123</code>
      </p>
      <p className="small">
        <Link to="/">← back to the website</Link>
      </p>
    </div>
  );
}
