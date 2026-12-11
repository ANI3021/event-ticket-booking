import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { daysFromNow, fakeApi, openApp, rockNight } from './test/fake-api';

const events = (...list: object[]) => ({ 'GET /api/events': { body: list } });
const session = { token: 'token', user: { id: 'u1', name: 'Ada', email: 'ada@example.com', role: 'user' } };

describe('Logging in', () => {
  it('asks visitors to log in first', async () => {
    fakeApi({});
    openApp('/');
    expect(await screen.findByRole('button', { name: 'Log in' })).toBeVisible();
  });

  it('opens the events after logging in', async () => {
    const calls = fakeApi({ 'POST /api/auth/login': { body: session }, ...events(rockNight) });
    openApp('/login');
    await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'correct-horse');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Rock Night')).toBeVisible();
    expect(calls[0].body).toEqual({ email: 'ada@example.com', password: 'correct-horse' });
  });

  it('shows why a login failed', async () => {
    fakeApi({ 'POST /api/auth/login': { status: 401, body: { message: 'Incorrect email or password' } } });
    openApp('/login');
    await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-password');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password');
  });

  it('explains when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('Failed to fetch')));
    openApp('/register');
    await userEvent.type(screen.getByLabelText('Name'), 'Ada');
    await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'correct-horse');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot reach the server');
  });

  it('checks the registration form before sending it', async () => {
    const calls = fakeApi({});
    openApp('/register');
    await userEvent.type(screen.getByLabelText('Password'), 'short');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Use at least 8 characters')).toBeVisible();
    expect(calls).toEqual([]);
  });

  it('returns to the login page when the session has expired', async () => {
    fakeApi({ 'GET /api/events': { status: 401, body: { message: 'expired' } } });
    openApp('/', 'user');
    expect(await screen.findByRole('button', { name: 'Log in' })).toBeVisible();
  });
});

describe('Browsing events', () => {
  it('disables booking for a sold out event', async () => {
    fakeApi(events({ ...rockNight, seatsAvailable: 0 }));
    openApp('/', 'user');
    expect(await screen.findByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables booking for an event that has started', async () => {
    fakeApi(events({ ...rockNight, startsAt: daysFromNow(-1) }));
    openApp('/', 'user');
    expect(await screen.findByRole('button', { name: /started/i })).toBeDisabled();
  });

  it('searches as the user types', async () => {
    const calls = fakeApi({ ...events(rockNight), 'GET /api/events/search': { body: [] } });
    openApp('/', 'user');
    await userEvent.type(await screen.findByLabelText('Event name'), 'jazz');
    expect(await screen.findByText('No events match')).toBeVisible();
    expect(calls.at(-1)?.url).toBe('/api/events/search?name=jazz');
  });

  it('filters by category', async () => {
    const calls = fakeApi({ ...events(rockNight), 'GET /api/events/search': { body: [] } });
    openApp('/', 'user');
    await userEvent.click(await screen.findByRole('button', { name: 'Theatre' }));
    await waitFor(() => expect(calls.at(-1)?.url).toBe('/api/events/search?category=theatre'));
  });

  it('offers a retry when events cannot load', async () => {
    fakeApi({ 'GET /api/events': { status: 500, body: { message: 'Server error' } } });
    openApp('/', 'user');
    expect(await screen.findByRole('button', { name: 'Try again' })).toBeVisible();
  });
});

describe('Booking', () => {
  const openDialog = async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'Book Rock Night' }));
    return within(await screen.findByRole('dialog'));
  };

  it('books the chosen number of tickets', async () => {
    const calls = fakeApi({ ...events(rockNight), 'POST /api/events/e1/book': { status: 201, body: {} } });
    openApp('/', 'user');
    const dialog = await openDialog();
    await userEvent.click(dialog.getByRole('button', { name: 'More tickets' }));
    expect(dialog.getByTestId('total')).toHaveTextContent('1,000');
    await userEvent.click(dialog.getByRole('button', { name: 'Book 2 tickets' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(calls.find(({ method }) => method === 'POST')?.body).toEqual({ tickets: 2 });
  });

  it.each(['0', '21', '1.5'])('does not allow %s tickets', async (count) => {
    fakeApi(events(rockNight));
    openApp('/', 'user');
    const dialog = await openDialog();
    await userEvent.clear(dialog.getByLabelText('Tickets'));
    await userEvent.type(dialog.getByLabelText('Tickets'), count);
    expect(dialog.getByRole('button', { name: /^Book/ })).toBeDisabled();
  });

  it('shows why a booking was refused', async () => {
    fakeApi({ ...events(rockNight), 'POST /api/events/e1/book': { status: 409, body: { message: 'This event is sold out' } } });
    openApp('/', 'user');
    const dialog = await openDialog();
    await userEvent.click(dialog.getByRole('button', { name: 'Book 1 ticket' }));
    expect(await dialog.findByRole('alert')).toHaveTextContent('This event is sold out');
  });
});

describe('My bookings', () => {
  const booking = { id: 'b1', tickets: 2, totalPrice: 1000, bookedAt: daysFromNow(-5), status: 'confirmed', event: rockNight };

  it('offers Cancel only for confirmed upcoming bookings', async () => {
    fakeApi({
      'GET /api/bookings/me': {
        body: [
          booking,
          { ...booking, id: 'b2', status: 'cancelled' },
          { ...booking, id: 'b3', event: { ...rockNight, startsAt: daysFromNow(-1) } },
        ],
      },
    });
    openApp('/bookings', 'user');
    expect(await screen.findAllByText('Rock Night')).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: /cancel booking/i })).toHaveLength(1);
  });

  it('cancels after confirmation', async () => {
    const calls = fakeApi({
      'GET /api/bookings/me': { body: [booking] },
      'POST /api/bookings/b1/cancel': { body: { ...booking, status: 'cancelled' } },
    });
    openApp('/bookings', 'user');
    await userEvent.click(await screen.findByRole('button', { name: /cancel booking/i }));
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, cancel it' }));
    await waitFor(() => expect(calls.some(({ url }) => url === '/api/bookings/b1/cancel')).toBe(true));
  });

  it('explains when there are none', async () => {
    fakeApi({ 'GET /api/bookings/me': { body: [] } });
    openApp('/bookings', 'user');
    expect(await screen.findByText('No bookings yet')).toBeVisible();
  });
});

describe('Managing events', () => {
  it('is hidden from normal users', async () => {
    fakeApi(events(rockNight));
    openApp('/admin', 'user');
    expect(await screen.findByText('Rock Night')).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Manage' })).not.toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });

  it('adds an event', async () => {
    const calls = fakeApi({ ...events(), 'POST /api/events': { status: 201, body: rockNight } });
    openApp('/admin', 'admin');
    await userEvent.click((await screen.findAllByRole('button', { name: 'Add event' }))[0]);
    const form = within(await screen.findByRole('dialog'));
    await userEvent.type(form.getByLabelText('Name'), 'Opera');
    await userEvent.type(form.getByLabelText('Event code'), 'OP-1');
    await userEvent.type(form.getByLabelText('Venue'), 'Hall');
    await userEvent.type(form.getByLabelText('Date and time'), '2099-01-01T20:00');
    await userEvent.type(form.getByLabelText('Ticket price'), '99.5');
    await userEvent.type(form.getByLabelText('Seats'), '40');
    await userEvent.click(form.getByRole('button', { name: 'Save event' }));
    await waitFor(() => expect(calls.some(({ method }) => method === 'POST')).toBe(true));
    expect(calls.find(({ method }) => method === 'POST')?.body).toEqual({
      name: 'Opera',
      code: 'OP-1',
      venue: 'Hall',
      category: 'concert',
      startsAt: new Date('2099-01-01T20:00').toISOString(),
      price: 99.5,
      seatsAvailable: 40,
    });
  });

  it('updates an event without touching its seats', async () => {
    const calls = fakeApi({ ...events(rockNight), 'PUT /api/events/e1': { body: rockNight } });
    openApp('/admin', 'admin');
    await userEvent.click(await screen.findByRole('button', { name: 'Edit Rock Night' }));
    const form = within(await screen.findByRole('dialog'));
    await userEvent.clear(form.getByLabelText('Venue'));
    await userEvent.type(form.getByLabelText('Venue'), 'New Hall');
    await userEvent.click(form.getByRole('button', { name: 'Save event' }));
    await waitFor(() => expect(calls.some(({ method }) => method === 'PUT')).toBe(true));
    const body = calls.find(({ method }) => method === 'PUT')?.body;
    expect(body).toMatchObject({ venue: 'New Hall' });
    expect(body).not.toHaveProperty('seatsAvailable');
  });

  it('adds seats', async () => {
    const calls = fakeApi({ ...events(rockNight), 'POST /api/events/e1/add-seats': { body: rockNight } });
    openApp('/admin', 'admin');
    await userEvent.click(await screen.findByRole('button', { name: 'Add seats to Rock Night' }));
    await userEvent.type(await screen.findByLabelText('Seats to add'), '50');
    await userEvent.click(screen.getByRole('button', { name: 'Add seats' }));
    await waitFor(() => expect(calls.find(({ method }) => method === 'POST')?.body).toEqual({ seats: 50 }));
  });

  it('deletes after confirmation', async () => {
    const calls = fakeApi({ ...events(rockNight), 'DELETE /api/events/e1': { status: 204 } });
    openApp('/admin', 'admin');
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Rock Night' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, delete it' }));
    await waitFor(() => expect(calls.some(({ method }) => method === 'DELETE')).toBe(true));
  });
});
