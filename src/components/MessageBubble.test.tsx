import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MessageBubble } from './MessageBubble';

describe('MessageBubble', () => {
  it('labels the speaker and renders markup as plain text', () => {
    const { container } = render(<MessageBubble message={{ id: '1', role: 'bot', text: '<b>hi</b>' }} />);
    expect(screen.getByText('Bot said:')).toBeInTheDocument();
    expect(container).toHaveTextContent('<b>hi</b>');
    expect(container.querySelector('b')).toBeNull();
  });
});
