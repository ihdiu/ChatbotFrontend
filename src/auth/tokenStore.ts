/** Framework-free token store, shared by the Axios interceptors and React. */
const KEY = 'chatbot.token';
const listeners = new Set<() => void>();

function read(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

let token = read();
let expired = false;

const emit = () => listeners.forEach((listener) => listener());

export const tokenStore = {
  get: (): string | null => token,
  /** True when the last sign-out was caused by a 401. */
  wasExpired: (): boolean => expired,
  set(next: string): void {
    token = next;
    expired = false;
    try { localStorage.setItem(KEY, next); } catch { /* storage blocked: memory only */ }
    emit();
  },
  clear(reason: 'logout' | 'expired' = 'logout'): void {
    token = null;
    expired = reason === 'expired';
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    emit();
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
};
