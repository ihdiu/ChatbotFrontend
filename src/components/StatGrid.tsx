import type { Stat } from '../types/api';

export function StatGrid({ stats }: { stats: Stat[] }) {
  if (stats.length === 0) return <p className="muted">No stats yet.</p>;
  return (
    <dl className="grid grid-stats">
      {stats.map((stat) => (
        <div className="card" key={stat.label}>
          <dt className="muted">{stat.label}</dt>
          <dd className="stat-value">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
