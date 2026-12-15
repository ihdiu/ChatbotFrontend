import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { errorMessage } from '../api/client';
import { login } from '../api/services';
import type { LoginRedirectState } from '../auth/ProtectedRoute';
import { tokenStore } from '../auth/tokenStore';
import { useAuth } from '../auth/useAuth';
import { chatStore } from '../hooks/chatStore';

export function LoginPage() {
  const { isLoggedIn } = useAuth();
  const state = useLocation().state as LoginRedirectState | null;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (isLoggedIn) return <Navigate to={state?.from ?? '/dashboard'} replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter your username and password.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const token = await login({ username: username.trim(), password });
      rememberUser(username.trim());
      tokenStore.set(token);
    } catch (caught) {
      setError(errorMessage(caught));
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <form className="card login" onSubmit={submit} noValidate>
        <div className="login-header">
          <h1>Log in</h1>
          <p className="muted">Welcome back! Please sign in to continue.</p>
        </div>
        {state?.expired && (
          <p className="notice" role="status">Your session expired. Please log in again.</p>
        )}
        <div className="field">
          <label htmlFor="username">Username</label>
          <input id="username" autoComplete="username" autoFocus placeholder="Enter your username"
            value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" placeholder="Enter your password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="error-text" role="alert">{error}</p>}
        <button type="submit" className="button login-submit" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </div>
  );
}

const LAST_USER_KEY = 'chatbot.user';

/** An unsent message survives re-login by the same user only. */
function rememberUser(username: string): void {
  try {
    const previous = sessionStorage.getItem(LAST_USER_KEY);
    if (previous && previous !== username) chatStore.reset();
    sessionStorage.setItem(LAST_USER_KEY, username);
  } catch { /* storage blocked */ }
}
