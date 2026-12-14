/** Documented in the task brief. */
export interface LoginRequest { username: string; password: string }
export interface LoginResponse { token: string }
export interface ChatRequest { message: string }
export interface ChatResponse { reply: string }
export interface ApiErrorBody { status: number; error: string; message: string; timestamp: string }

/**
 * The brief does not document the shapes below. They are the app's own models;
 * `api/parsers.ts` maps the raw JSON onto them and is the only place to change.
 */
export interface Feature { title: string; description: string }
export interface Stat { label: string; value: string }
export interface Announcement { title: string; body: string; date: string }
export interface HomeData { features: Feature[]; stats: Stat[]; announcements: Announcement[] }

export interface User { name: string; detail: string }
export interface Activity { description: string; timestamp: string }
export interface DashboardData { user: User; stats: Stat[]; recentActivity: Activity[] }

export interface ChatMessage { id: string; role: 'user' | 'bot'; text: string }
