import type {
  ChatMessage, ChatRequest, ChatResponse, DashboardData, HomeData, LoginRequest, LoginResponse,
} from '../types/api';
import { api } from './client';
import { parseDashboard, parseHome, parseMessages, UnexpectedResponseError } from './parsers';

export async function getHome(signal?: AbortSignal): Promise<HomeData> {
  const { data } = await api.get<unknown>('/api/public/home', { signal });
  return parseHome(data);
}

export async function login(body: LoginRequest): Promise<string> {
  const { data } = await api.post<LoginResponse>('/api/auth/login', body);
  if (!data?.token) throw new UnexpectedResponseError('a login response');
  return data.token;
}

export async function getDashboard(signal?: AbortSignal): Promise<DashboardData> {
  const { data } = await api.get<unknown>('/api/dashboard', { signal });
  return parseDashboard(data);
}

export async function getMessages(signal?: AbortSignal): Promise<ChatMessage[]> {
  const { data } = await api.get<unknown>('/api/messages', { signal });
  return parseMessages(data);
}

export async function sendChat(message: string): Promise<string> {
  const body: ChatRequest = { message };
  const { data } = await api.post<ChatResponse>('/api/chat', body);
  if (typeof data?.reply !== 'string') throw new UnexpectedResponseError('a chat reply');
  return data.reply;
}
