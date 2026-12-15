import { Link } from 'react-router-dom';
import { getHome } from '../api/services';
import { useAuth } from '../auth/useAuth';
import { ErrorNotice, Spinner } from '../components/Feedback';
import { StatGrid } from '../components/StatGrid';
import { useAsync } from '../hooks/useAsync';

export function HomePage() {
  const { state, retry } = useAsync(getHome);
  const { isLoggedIn } = useAuth();

  return (
    <div className="home-page">
      <section className="hero-card">
        <h1>Chat with our assistant</h1>
        <p>Sign in to see your dashboard and start a conversation.</p>
        <Link className="button" to={isLoggedIn ? '/dashboard' : '/login'}>
          {isLoggedIn ? 'Go to dashboard' : 'Log in'}
        </Link>
      </section>

      {state.status === 'loading' && <Spinner label="Loading content…" />}
      {state.status === 'error' && <ErrorNotice message={state.message} onRetry={retry} />}
      {state.status === 'success' && (
        <>
          <section className="card section-card" aria-labelledby="features">
            <h2 id="features">Features</h2>
            {state.data.features.length === 0 && <p className="muted">No features listed.</p>}
            <ul className="grid grid-features">
              {state.data.features.map((f) => (
                <li className="subcard feature-card" key={f.title}>
                  <h3>{f.title}</h3>
                  <p>{f.description}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="card section-card" aria-labelledby="stats">
            <h2 id="stats">Stats</h2>
            <StatGrid stats={state.data.stats} />
          </section>

          <section className="card section-card" aria-labelledby="news">
            <h2 id="news">Announcements</h2>
            {state.data.announcements.length === 0 && <p className="muted">No announcements.</p>}
            <ul className="stack">
              {state.data.announcements.map((a, i) => (
                <li className="subcard announcement-row" key={`${i}-${a.title}`}>
                  {a.date && <small className="announcement-date">{a.date}</small>}
                  <div className="announcement-content">
                    <h3>{a.title || a.body}</h3>
                    {a.title && a.body && <p>{a.body}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
