/**
 * Send state lives outside React so that leaving the chat page (or being sent to
 * login by a 401) neither loses a message nor lets an in-flight one be sent twice.
 */
import { errorMessage } from '../api/client';
import { sendChat } from '../api/services';
import type { ChatMessage } from '../types/api';

const PENDING_KEY = 'chatbot.pending';

export type SendStatus = 'idle' | 'sending' | 'error';

export interface ChatSnapshot {
  status: SendStatus;
  error: string;
  /** The message still waiting for a reply, or ''. */
  unanswered: string;
  /** Exchanges completed since history was last loaded. */
  sent: ChatMessage[];
  streamingId: string | null;
}

function readPending(): string {
  try { return sessionStorage.getItem(PENDING_KEY) ?? ''; } catch { return ''; }
}
function writePending(text: string): void {
  try {
    if (text) sessionStorage.setItem(PENDING_KEY, text);
    else sessionStorage.removeItem(PENDING_KEY);
  } catch { /* storage blocked: memory only */ }
}

function initial(): ChatSnapshot {
  const unanswered = readPending();
  return {
    status: unanswered ? 'error' : 'idle',
    error: unanswered ? 'Your last message did not get a reply.' : '',
    unanswered,
    sent: [],
    streamingId: null,
  };
}

let snapshot = initial();
/** Bumped on reset so a reply for a previous user is discarded. */
let generation = 0;
const listeners = new Set<() => void>();

function update(patch: Partial<ChatSnapshot>): void {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((listener) => listener());
}

export const chatStore = {
  getSnapshot: (): ChatSnapshot => snapshot,
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  async send(text: string): Promise<void> {
    if (snapshot.status === 'sending' || !text) return;
    const started = generation;
    writePending(text);
    update({ status: 'sending', error: '', unanswered: text });
    try {
      const reply = await sendChat(text);
      if (started !== generation) return;
      writePending('');
      const id = crypto.randomUUID();
      update({
        status: 'idle',
        unanswered: '',
        streamingId: id,
        sent: [...snapshot.sent, { id: `${id}-q`, role: 'user', text }, { id, role: 'bot', text: reply }],
      });
    } catch (error) {
      if (started === generation) update({ status: 'error', error: errorMessage(error) });
    }
  },
  /** Fresh history from the server already contains everything sent so far. */
  clearSent(): void {
    update({ sent: [], streamingId: null });
  },
  reset(): void {
    generation += 1;
    writePending('');
    update(initial());
  },
};
