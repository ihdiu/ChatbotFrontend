import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { tokenStore } from '../auth/tokenStore';
import { api } from './client';
import { login, sendChat } from './services';

const original = api.defaults.adapter;
afterEach(() => { api.defaults.adapter = original; tokenStore.clear(); });

const fail = (status: number, config: InternalAxiosRequestConfig) =>
  Promise.reject(new AxiosError('failed', undefined, config, undefined, {
    status, statusText: '', headers: {}, config, data: {},
  }));

describe('API client', () => {
  it('sends the token and signs out when a protected request returns 401', async () => {
    tokenStore.set('abc');
    let header: unknown;
    api.defaults.adapter = (config) => { header = config.headers.get('Authorization'); return fail(401, config); };

    await expect(sendChat('hi')).rejects.toThrow();
    expect(header).toBe('Bearer abc');
    expect(tokenStore.get()).toBeNull();
    expect(tokenStore.wasExpired()).toBe(true);
  });

  it('does not treat wrong credentials as an expired session', async () => {
    api.defaults.adapter = (config) => fail(401, config);
    await expect(login({ username: 'a', password: 'b' })).rejects.toThrow();
    expect(tokenStore.wasExpired()).toBe(false);
  });

  it('retries a failed GET once but never a chat POST', async () => {
    const adapter = vi.fn<AxiosAdapter>((config) => fail(500, config));
    api.defaults.adapter = adapter;

    await expect(api.get('/api/dashboard')).rejects.toThrow();
    expect(adapter).toHaveBeenCalledTimes(2);

    adapter.mockClear();
    await expect(sendChat('hi')).rejects.toThrow();
    expect(adapter).toHaveBeenCalledTimes(1);
  });
});
