import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { tokenStore } from './tokenStore';
import { useAuth } from './useAuth';

export interface LoginRedirectState { from: string; expired: boolean }

export function ProtectedRoute() {
  const { isLoggedIn } = useAuth();
  const { pathname } = useLocation();
  if (isLoggedIn) return <Outlet />;
  const state: LoginRedirectState = { from: pathname, expired: tokenStore.wasExpired() };
  return <Navigate to="/login" replace state={state} />;
}
