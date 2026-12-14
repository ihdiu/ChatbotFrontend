import type {
  Activity, Announcement, ChatMessage, DashboardData, Feature, HomeData, Stat,
} from '../types/api';

type Json = Record<string, unknown>;

export class UnexpectedResponseError extends Error {
  constructor(what: string) {
    super(`The server sent ${what} in a format this app does not recognise.`);
    this.name = 'UnexpectedResponseError';
  }
}

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** First string or number found under any of the given keys. */
function pick(source: unknown, ...keys: string[]): string {
  if (!isObject(source)) return '';
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' || typeof value === 'number') return String(value);
  }
  return '';
}

const humanise = (key: string): string =>
  key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase());

/** Accepts `[{ label, value }]` or `{ totalUsers: 10 }`. */
function parseStats(raw: unknown): Stat[] {
  if (isObject(raw)) {
    return Object.keys(raw).map((key) => ({ label: humanise(key), value: pick(raw, key) })).filter((s) => s.value !== '');
  }
  return list(raw)
    .map((item) => ({ label: pick(item, 'label', 'name', 'title'), value: pick(item, 'value', 'count') }))
    .filter((s) => s.label !== '' && s.value !== '');
}

const parseFeature = (item: unknown): Feature => ({
  title: typeof item === 'string' ? item : pick(item, 'title', 'name'),
  description: pick(item, 'description', 'text', 'summary'),
});

const parseAnnouncement = (item: unknown): Announcement => ({
  title: typeof item === 'string' ? item : pick(item, 'title', 'headline'),
  body: pick(item, 'body', 'message', 'content', 'description', 'text'),
  date: pick(item, 'date', 'publishedAt', 'createdAt', 'timestamp'),
});

export function parseHome(raw: unknown): HomeData {
  if (!isObject(raw) || !['features', 'stats', 'announcements'].some((k) => k in raw)) {
    throw new UnexpectedResponseError('home page content');
  }
  return {
    features: list(raw.features).map(parseFeature).filter((f) => f.title !== ''),
    stats: parseStats(raw.stats),
    announcements: list(raw.announcements).map(parseAnnouncement).filter((a) => a.title !== '' || a.body !== ''),
  };
}

const parseActivity = (item: unknown): Activity => ({
  description: typeof item === 'string' ? item : pick(item, 'description', 'title', 'action', 'message', 'text'),
  timestamp: pick(item, 'timestamp', 'date', 'time', 'createdAt', 'at'),
});

export function parseDashboard(raw: unknown): DashboardData {
  if (!isObject(raw) || !('user' in raw)) throw new UnexpectedResponseError('dashboard data');
  const { user } = raw;
  return {
    user: {
      name: typeof user === 'string' ? user : pick(user, 'name', 'fullName', 'displayName', 'username'),
      detail: pick(user, 'email', 'role'),
    },
    stats: parseStats(raw.stats),
    recentActivity: list(raw.recentActivity ?? raw.activity ?? raw.activities)
      .map(parseActivity)
      .filter((a) => a.description !== ''),
  };
}

const BOT_ROLES = ['bot', 'assistant', 'ai', 'system'];

/** Accepts one message per item, or `{ message, reply }` exchange pairs. */
export function parseMessages(raw: unknown): ChatMessage[] {
  const items = Array.isArray(raw) ? raw : isObject(raw) ? (raw.messages ?? raw.history) : undefined;
  if (!Array.isArray(items)) throw new UnexpectedResponseError('chat history');

  return items.flatMap((item: unknown, index): ChatMessage[] => {
    const id = pick(item, 'id') || `history-${index}`;
    const reply = pick(item, 'reply');
    if (reply !== '') {
      const question = pick(item, 'message');
      const bot: ChatMessage = { id: `${id}-bot`, role: 'bot', text: reply };
      return question ? [{ id: `${id}-user`, role: 'user', text: question }, bot] : [bot];
    }
    const text = pick(item, 'text', 'content', 'message');
    const role = pick(item, 'role', 'sender', 'from', 'author').toLowerCase();
    return text ? [{ id, role: BOT_ROLES.includes(role) ? 'bot' : 'user', text }] : [];
  });
}
