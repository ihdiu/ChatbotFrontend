import { useSyncExternalStore } from 'react';
import { tokenStore } from './tokenStore';

export function useAuth() {
  const token = useSyncExternalStore(tokenStore.subscribe, tokenStore.get);
  return { isLoggedIn: token !== null };
}
