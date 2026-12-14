import { useEffect, useSyncExternalStore } from 'react';
import { getMessages } from '../api/services';
import type { ChatMessage } from '../types/api';
import { chatStore } from './chatStore';
import { useAsync } from './useAsync';

export function useChat() {
  const { state: history, retry: reloadHistory } = useAsync(getMessages);
  const { status, error, unanswered, sent, streamingId } = useSyncExternalStore(
    chatStore.subscribe, chatStore.getSnapshot,
  );

  useEffect(() => {
    if (history.status === 'loading') chatStore.clearSent();
  }, [history.status]);

  // A retried message may already be in history if the server stored it before failing.
  const stored = history.status === 'success' ? history.data : [];
  const last = stored[stored.length - 1];
  const alreadyStored = last?.role === 'user' && last.text === unanswered;

  const messages: ChatMessage[] = [
    ...(alreadyStored ? stored.slice(0, -1) : stored),
    ...sent,
    ...(unanswered ? [{ id: 'pending', role: 'user' as const, text: unanswered }] : []),
  ];

  return {
    history,
    reloadHistory,
    messages,
    status,
    error,
    streamingId,
    sendMessage: (text: string) => void chatStore.send(text),
    retrySend: () => void chatStore.send(unanswered),
  };
}
