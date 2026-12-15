import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { tokenStore } from '../auth/tokenStore';
import { useAuth } from '../auth/useAuth';
import { chatStore } from '../hooks/chatStore';

const LAST_USER_KEY = 'chatbot.user';

function getStoredUsername(): string {
  try {
    return sessionStorage.getItem(LAST_USER_KEY) || 'there';
  } catch {
    return 'there';
  }
}

function DashboardIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9.5L10 3.5l7 6V16.5a1 1 0 01-1 1h-4v-4.5H8v4.5H4a1 1 0 01-1-1V9.5z" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 5.5A2.5 2.5 0 016.5 3h7A2.5 2.5 0 0116 5.5v5A2.5 2.5 0 0113.5 13H8l-4 3.5V5.5z" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12.5 6V4.5A1.5 1.5 0 0011 3H5.5A1.5 1.5 0 004 4.5v11A1.5 1.5 0 005.5 17H11a1.5 1.5 0 001.5-1.5V14m-2-4h7m0 0l-2.5-2.5M17.5 10L15 12.5" />
    </svg>
  );
}

export function Layout() {
  const { isLoggedIn } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);

  const isWorkspaceRoute = pathname.startsWith('/dashboard') || pathname.startsWith('/chat');
  const username = getStoredUsername();

  // Move focus to the content on navigation so screen readers announce the new page.
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (!main.current?.contains(document.activeElement)) main.current?.focus();
  }, [pathname]);

  const logout = () => {
    chatStore.reset();
    navigate('/');
    // Clear after leaving the protected page so the guard does not redirect to /login.
    setTimeout(() => tokenStore.clear(), 0);
  };

  if (isWorkspaceRoute) {
    return (
      <div className="app-shell app-shell-workspace">
        <aside className="sidebar" aria-label="Workspace navigation">
          <div className="sidebar-top">
            <Link to="/" className="brand">Chatbot App</Link>
            <nav className="sidebar-nav" aria-label="Main">
              <NavLink to="/dashboard" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
                <DashboardIcon />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/chat" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
                <ChatIcon />
                <span>Chat</span>
              </NavLink>
              <button type="button" className="sidebar-link sidebar-button" onClick={logout}>
                <LogoutIcon />
                <span>Log out</span>
              </button>
            </nav>
          </div>
        </aside>

        <div className="workspace-content">
          <header className="workspace-topbar">
            <div className="workspace-topbar-inner">
              <span className="welcome-pill">
                <span className="muted">Welcome, </span>
                <strong>{username}</strong>
              </span>
            </div>
          </header>
          <main ref={main} tabIndex={-1} className="main main-workspace">
            <Outlet />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-shell${pathname === '/login' ? ' app-shell-login' : ''}`}>
      <header className="header">
        <div className="header-inner">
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
        </div>
      </header>
      <main ref={main} tabIndex={-1} className={`main${pathname === '/login' ? ' main-login' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
}
