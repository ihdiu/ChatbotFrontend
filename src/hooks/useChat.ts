import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../api/client';
import { getMessages, sendChat } from '../api/services';
import type { ChatMessage } from '../types/api';
import { useAsync } from './useAsync';

/** A message that has no reply yet. Kept in sessionStorage so a 401 or refresh does not lose it. */
const PENDING_KEY = 'chatbot.pending';
const pending = {
  get(): string { try { return sessionStorage.getItem(PENDING_KEY) ?? ''; } catch { return ''; } },
  set(text: string): void { try { sessionStorage.setItem(PENDING_KEY, text); } catch { /* ignore */ } },
  clear(): void { try { sessionStorage.removeItem(PENDING_KEY); } catch { /* ignore */ } },
};

export const clearPendingMessage = pending.clear;

type SendState = { status: 'idle' } | { status: 'sending' } | { status: 'error'; message: string };

export function useChat() {
  const { state: history, retry: reloadHistory } = useAsync(getMessages);
  const [sent, setSent] = useState<ChatMessage[]>([]);
  const [unanswered, setUnanswered] = useState(pending.get);
  const [send, setSend] = useState<SendState>(() =>
    pending.get() ? { status: 'error', message: 'Your last message did not get a reply.' } : { status: 'idle' },
  );
  const [streamingId, setStreamingId] = useState<string | null>(null);

  const deliver = useCallback(async (text: string) => {
    pending.set(text);
    setUnanswered(text);
    setSend({ status: 'sending' });
    try {
      const reply = await sendChat(text);
      pending.clear();
      setUnanswered('');
      const id = crypto.randomUUID();
      setSent((all) => [...all, { id: `${id}-q`, role: 'user', text }, { id, role: 'bot', text: reply }]);
      setStreamingId(id);
      setSend({ status: 'idle' });
    } catch (error) {
      setSend({ status: 'error', message: errorMessage(error) });
    }
  }, []);

  // A retried message may already be in history if the server stored it before failing.
  const stored = history.status === 'success' ? history.data : [];
  const last = stored[stored.length - 1];
  const alreadyStored = last?.role === 'user' && last.text === unanswered;

  const messages: ChatMessage[] = [
    ...(alreadyStored ? stored.slice(0, -1) : stored),
    ...sent,
    ...(unanswered ? [{ id: 'pending', role: 'user' as const, text: unanswered }] : []),
  ];

  useEffect(() => {
    // Reloaded history includes everything sent this session.
    if (history.status === 'loading') setSent([]);
  }, [history.status]);

  return {
    history,
    reloadHistory,
    messages,
    send,
    streamingId,
    sendMessage: deliver,
    retrySend: () => void deliver(unanswered),
  };
}
