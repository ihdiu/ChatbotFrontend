import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ProtectedRoute } from './ProtectedRoute';
import { tokenStore } from './tokenStore';

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/chat" element={<p>Chat page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe('ProtectedRoute', () => {
  it('redirects to login without a token', () => {
    tokenStore.clear();
    renderAt('/chat');
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('shows the page, then redirects as soon as the token expires', () => {
    tokenStore.set('abc');
    renderAt('/chat');
    expect(screen.getByText('Chat page')).toBeInTheDocument();
    act(() => tokenStore.clear('expired'));
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });
});
