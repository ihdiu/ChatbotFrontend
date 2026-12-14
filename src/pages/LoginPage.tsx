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
    <form className="card login" onSubmit={submit} noValidate>
      <h1>Log in</h1>
      {state?.expired && (
        <p className="notice" role="status">Your session expired. Please log in again.</p>
      )}
      <label htmlFor="username">Username</label>
      <input id="username" autoComplete="username" autoFocus placeholder="candidate-yourname"
        value={username} onChange={(e) => setUsername(e.target.value)} />
      <label htmlFor="password">Password</label>
      <input id="password" type="password" autoComplete="current-password"
        value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="error-text" role="alert">{error}</p>}
      <button type="submit" className="button" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
    </form>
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
