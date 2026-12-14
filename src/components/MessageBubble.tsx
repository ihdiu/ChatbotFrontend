import { useEffect, useState } from 'react';
import type { ChatMessage } from '../types/api';

const WORD_DELAY_MS = 45;

/** Reveals text word by word (client-side streaming). */
function useWordStream(text: string, enabled: boolean, onStep?: () => void): string {
  const words = text.split(/(?<=\s)/);
  const [count, setCount] = useState(enabled ? 1 : words.length);

  useEffect(() => {
    onStep?.();
    if (!enabled || count >= words.length) return;
    const timer = setTimeout(() => setCount((c) => c + 1), WORD_DELAY_MS);
    return () => clearTimeout(timer);
  }, [count, enabled, words.length, onStep]);

  return enabled ? words.slice(0, count).join('') : text;
}

interface Props { message: ChatMessage; animate?: boolean; onGrow?: () => void }

export function MessageBubble({ message, animate = false, onGrow }: Props) {
  const text = useWordStream(message.text, animate, onGrow);
  return (
    <li className={`bubble bubble-${message.role}`}>
      <span className="visually-hidden">{message.role === 'user' ? 'You said: ' : 'Bot said: '}</span>
      {/* Screen readers get the whole reply at once instead of each word. */}
      {animate ? (
        <>
          <span aria-hidden="true">{text}</span>
          <span className="visually-hidden">{message.text}</span>
        </>
      ) : text}
    </li>
  );
}
