import { clearSession, getSession, type Session } from './session';

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];

interface EventSummary {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
}

export interface Event extends EventSummary {
  price: number;
  seatsAvailable: number;
}

export interface Booking {
  id: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
  event: EventSummary;
}

export type NewEvent = Omit<Event, 'id'>;
export type EventChanges = Omit<NewEvent, 'seatsAvailable'>;

/** Query parameters accepted by GET /api/events/search. */
export type EventSearch = Partial<
  Record<'name' | 'venue' | 'category' | 'dateFrom' | 'dateTo' | 'minPrice' | 'maxPrice', string>
>;

const BASE_URL = import.meta.env.VITE_API_URL ?? '';

const OFFLINE = 'Cannot reach the server. Check that it is running, then try again.';

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = getSession()?.token;
  const response = await fetch(`${BASE_URL}/api${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new Error(OFFLINE);
  });
  // The development server answers 502 while the API is still starting.
  if (response.status === 502) throw new Error(OFFLINE);

  if (response.ok) return response.status === 204 ? (undefined as T) : response.json();

  // The token was rejected, so the app must ask the user to log in again.
  if (response.status === 401 && token) clearSession();

  const problem = await response.json().catch(() => ({}));
  throw new Error(problem.errors?.[0]?.message ?? problem.message ?? 'Something went wrong. Please try again.');
}

export const api = {
  login: (form: { email: string; password: string }) => request<Session>('POST', '/auth/login', form),
  register: (form: { name: string; email: string; password: string }) =>
    request<Session>('POST', '/auth/register', form),

  findEvents: (search: EventSearch) => {
    const query = new URLSearchParams(search).toString();
    return request<Event[]>('GET', query ? `/events/search?${query}` : '/events');
  },
  createEvent: (event: NewEvent) => request<Event>('POST', '/events', event),
  updateEvent: (id: string, changes: EventChanges) => request<Event>('PUT', `/events/${id}`, changes),
  deleteEvent: (id: string) => request<void>('DELETE', `/events/${id}`),
  addSeats: (id: string, seats: number) => request<Event>('POST', `/events/${id}/add-seats`, { seats }),

  bookTickets: (id: string, tickets: number) => request<Booking>('POST', `/events/${id}/book`, { tickets }),
  findMyBookings: () => request<Booking[]>('GET', '/bookings/me'),
  cancelBooking: (id: string) => request<Booking>('POST', `/bookings/${id}/cancel`),
};
