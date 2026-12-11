import { render } from '@testing-library/react';
import App from '@/App';

type Reply = { status?: number; body?: unknown };
export interface Call {
  method: string;
  url: string;
  body: unknown;
}

/** Replaces fetch with canned replies keyed like "POST /api/auth/login", and records every call. */
export function fakeApi(replies: Record<string, Reply>): Call[] {
  const calls: Call[] = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    const method = init.method ?? 'GET';
    calls.push({ method, url, body: init.body ? JSON.parse(String(init.body)) : undefined });
    const reply = replies[`${method} ${url.split('?')[0]}`];
    if (!reply) throw new Error(`No fake reply for ${method} ${url}`);
    const { status = 200, body } = reply;
    return new Response(status === 204 ? null : JSON.stringify(body), { status });
  });
  return calls;
}

export function openApp(path: string, role?: 'user' | 'admin') {
  localStorage.clear();
  if (role) {
    const user = { id: 'u1', name: 'Ada', email: 'ada@example.com', role };
    localStorage.setItem('session', JSON.stringify({ token: 'token', user }));
  }
  window.history.pushState({}, '', path);
  return render(<App />);
}

const DAY = 24 * 60 * 60 * 1000;
export const daysFromNow = (days: number) => new Date(Date.now() + days * DAY).toISOString();

export const rockNight = {
  id: 'e1',
  code: 'ROCK-1',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  startsAt: daysFromNow(3),
  price: 500,
  seatsAvailable: 20,
};
