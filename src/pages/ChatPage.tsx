import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ErrorNotice, Spinner } from '../components/Feedback';
import { MessageBubble } from '../components/MessageBubble';
import { useChat } from '../hooks/useChat';

export function ChatPage() {
  const { history, reloadHistory, messages, status, error, streamingId, sendMessage, retrySend } = useChat();
  const [draft, setDraft] = useState('');
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const sending = status === 'sending';
  // Block new messages until a failed one is retried, so it is never silently dropped.
  const blocked = sending || status === 'error' || history.status !== 'success';

  const scrollToEnd = useCallback(() => {
    const element = log.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, []);

  useEffect(scrollToEnd, [messages.length, status, scrollToEnd]);
  useEffect(() => { if (!blocked) input.current?.focus({ preventScroll: true }); }, [blocked]);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const text = draft.trim();
    if (!text || blocked) return;
    setDraft('');
    sendMessage(text);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    submit();
  };

  return (
    <section className="chat-card" aria-labelledby="chat-title">
      <div className="chat-header">
        <h1 id="chat-title">Chat</h1>
        <p className="muted">Start a conversation with your assistant.</p>
      </div>

      <div className="chat-body">
        <div className="chat-log" ref={log} role="log" aria-label="Conversation" tabIndex={0}>
          {history.status === 'loading' && <Spinner label="Loading history…" />}
          {history.status === 'error' && <ErrorNotice message={history.message} onRetry={reloadHistory} />}
          {history.status === 'success' && messages.length === 0 && (
            <p className="muted">No messages yet. Say hello.</p>
          )}
          <ul className="messages">
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} animate={m.id === streamingId}
                onGrow={m.id === streamingId ? scrollToEnd : undefined} />
            ))}
          </ul>
          {sending && (
            <div className="bubble bubble-bot typing" role="status">
              <span className="visually-hidden">Bot is typing</span>
              <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
            </div>
          )}
          {status === 'error' && <ErrorNotice message={error} onRetry={retrySend} />}
        </div>

        <form className="composer" onSubmit={submit}>
          <label htmlFor="message" className="visually-hidden">Message</label>
          <textarea id="message" ref={input} rows={1} value={draft}
            placeholder="Type a message. Enter sends, Shift+Enter adds a line."
            onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown} />
          <button type="submit" className="button" disabled={blocked || !draft.trim()}>Send</button>
        </form>
      </div>
    </section>
  );
}
