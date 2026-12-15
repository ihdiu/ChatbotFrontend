import { Link } from 'react-router-dom';
import { getDashboard } from '../api/services';
import { ErrorNotice, Spinner } from '../components/Feedback';
import { StatGrid } from '../components/StatGrid';
import { useAsync } from '../hooks/useAsync';

export function DashboardPage() {
  const { state, retry } = useAsync(getDashboard);

  if (state.status === 'loading') return <Spinner label="Loading dashboard…" />;
  if (state.status === 'error') return <ErrorNotice message={state.message} onRetry={retry} />;

  const { user, stats, recentActivity } = state.data;
  return (
    <div className="dashboard-page">
      <section className="welcome-card">
        <h1>Welcome, {user.name || 'there'}</h1>
        {user.detail && <p className="muted">{user.detail}</p>}
        <Link className="button" to="/chat">Open chat</Link>
      </section>

      <section className="dashboard-section" aria-labelledby="stats">
        <h2 id="stats">Your stats</h2>
        <StatGrid stats={stats} />
      </section>

      <section className="dashboard-section" aria-labelledby="activity">
        <h2 id="activity">Recent activity</h2>
        {recentActivity.length === 0 ? (
          <div className="card">
            <p className="muted">No activity yet.</p>
          </div>
        ) : (
          <div className="card activity-card">
            <ul className="activity-list">
              {recentActivity.map((a, i) => (
                <li className="activity-row" key={`${i}-${a.timestamp}`}>
                  <span className="activity-desc">{a.description}</span>
                  {a.timestamp && <small className="muted activity-time">{formatDate(a.timestamp)}</small>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}
