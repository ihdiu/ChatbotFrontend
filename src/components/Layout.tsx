import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { tokenStore } from '../auth/tokenStore';
import { useAuth } from '../auth/useAuth';
import { clearPendingMessage } from '../hooks/useChat';

export function Layout() {
  const { isLoggedIn } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);

  // Move focus to the content on navigation so screen readers announce the new page.
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (!main.current?.contains(document.activeElement)) main.current?.focus();
  }, [pathname]);

  const logout = () => {
    clearPendingMessage();
    navigate('/');
    // Clear after leaving the protected page so the guard does not redirect to /login.
    setTimeout(() => tokenStore.clear(), 0);
  };

  return (
    <>
      <header className="header">
        <Link to="/" className="brand">Chatbot App</Link>
        <nav aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          {isLoggedIn ? (
            <>
              <NavLink to="/dashboard">Dashboard</NavLink>
              <NavLink to="/chat">Chat</NavLink>
              <button type="button" className="link-button" onClick={logout}>Log out</button>
            </>
          ) : (
            <NavLink to="/login">Log in</NavLink>
          )}
        </nav>
      </header>
      <main ref={main} tabIndex={-1} className="main">
        <Outlet />
      </main>
    </>
  );
}
