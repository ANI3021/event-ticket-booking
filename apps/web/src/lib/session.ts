import { useSyncExternalStore } from 'react';

export interface Session {
  token: string;
  user: { id: string; name: string; email: string; role: 'user' | 'admin' };
}

const KEY = 'session';
const listeners = new Set<() => void>();

// React needs the same object back until the stored text changes.
let cached: { text: string | null; session: Session | null } = { text: null, session: null };

function parse(text: string | null): Session | null {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export function getSession(): Session | null {
  const text = localStorage.getItem(KEY);
  if (text !== cached.text) cached = { text, session: parse(text) };
  return cached.session;
}

function store(text: string | null) {
  if (text) localStorage.setItem(KEY, text);
  else localStorage.removeItem(KEY);
  listeners.forEach((notify) => notify());
}

export const saveSession = (session: Session) => store(JSON.stringify(session));
export const clearSession = () => store(null);

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** The logged-in user's session, kept in step across components and browser tabs. */
export const useSession = () => useSyncExternalStore(subscribe, getSession);
