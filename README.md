# Marquee: Event Ticket Booking System

Marquee is a full-stack app for finding events and booking tickets. Users register, search upcoming events, book tickets and cancel bookings. Admins add, edit and delete events, and add seats.

![Upcoming events](docs/screenshots/events.png)

## Tech stack

| Part | Built with |
|---|---|
| API | NestJS 12, TypeScript, JWT, Argon2, Zod |
| Database | PostgreSQL through Drizzle ORM. Runs locally as PGlite, which is Postgres saved to disk with no server to install |
| Web app | React 19, Vite 8, Tailwind CSS 4, TanStack Query |
| UI | shadcn/ui, React Bits, Lucide icons |
| Tests | Vitest, Supertest, Testing Library, Playwright |

## Run it locally

You need [Node.js](https://nodejs.org) 22.22 or newer (24 is recommended). Run everything from the project root.

Install the packages:

```bash
npm install
```

Create the database with sample events and an admin. Do this while the app is stopped:

```bash
npm run seed
```

Start the API and the web app together:

```bash
npm run dev
```

Open <http://localhost:5173>. The API needs a few seconds longer to start than the web app.

- **As a user:** register an account in the app.
- **As an admin:** log in with `admin@example.com` and `admin-password`. These are for local use only.

To run only one side, use `npm run dev -w api` (port 3000) or `npm run dev -w web` (port 5173).

### Settings

Everything works locally without settings. These environment variables change the defaults:

| Variable | Used by | Purpose |
|---|---|---|
| `DATABASE_URL` | API | Use a PostgreSQL server instead of the local database |
| `JWT_SECRET` | API | Signs login tokens. Required in production |
| `WEB_ORIGIN` | API | Web address allowed to call the API. Defaults to `http://localhost:5173` |
| `API_PORT` | Both | API port during development. Defaults to 3000 |
| `PORT` | API | API port in production, usually set by the host |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Seed | Admin account. The password is required in production |
| `VITE_API_URL` | Web app | Address of a deployed API |

## Tests

```bash
npm test
```

| Suite | Command | Covers |
|---|---|---|
| API | `npm test -w api` | Every endpoint and business rule, against real Postgres |
| API coverage | `npm run test:cov -w api` | The same, with a coverage report |
| Web app | `npm test -w web` | Every screen, with a fake API |
| End to end | `npm run test:e2e` | Full journeys in a real browser. Stop `npm run dev` first |

End-to-end tests use Edge on Windows and Chrome elsewhere. Latest results: [test report](docs/test-report.md).

## API

Every endpoint needs an `Authorization: Bearer <token>` header, except register and login.

| Endpoint | Who | Purpose |
|---|---|---|
| `POST /api/auth/register` | Anyone | Create an account |
| `POST /api/auth/login` | Anyone | Get a token |
| `GET /api/events` | Users | List upcoming events |
| `GET /api/events/search` | Users | Filter by `name`, `venue`, `category`, `dateFrom`, `dateTo`, `minPrice`, `maxPrice` |
| `POST /api/events` | Admins | Add an event |
| `PUT /api/events/:id` | Admins | Update an event |
| `DELETE /api/events/:id` | Admins | Delete an event |
| `POST /api/events/:id/add-seats` | Admins | Add seats: `{ "seats": 50 }` |
| `POST /api/events/:id/book` | Users | Book tickets: `{ "tickets": 2 }` |
| `GET /api/bookings/me` | Users | List my bookings |
| `POST /api/bookings/:id/cancel` | Owner | Cancel a booking |

An event looks like this:

```json
{
  "code": "ROCK-1",
  "name": "Rock Night",
  "venue": "City Arena",
  "category": "concert",
  "startsAt": "2030-02-01T18:00:00Z",
  "price": 499.5,
  "seatsAvailable": 100
}
```

Categories are `concert`, `conference`, `sports`, `theatre` and `other`.

## Design decisions

- **No overselling.** Checking and taking seats is a single database statement, so two people cannot get the same last seat.
- **Cancel once.** A cancelled booking returns its seats in the same transaction, even if two requests arrive together.
- **Seats change only through booking, cancelling and add-seats.** `PUT` ignores `seatsAvailable`, because overwriting it could undo bookings made in the meantime.
- **Deleting keeps history.** An event with confirmed bookings cannot be deleted before it starts. Other events are hidden, so old bookings still make sense.
- **Nobody can register as an admin.** Admins come from the seed script.

Each API feature has a controller (HTTP), a service (rules) and a repository (database).

```
apps/api      NestJS API: auth, events, bookings
apps/web      React app
e2e           Browser tests
docs          Screenshots and test report
prompts       AI chat history
```

## Screenshots

| | |
|---|---|
| ![Log in](docs/screenshots/login.png) Log in | ![Book tickets](docs/screenshots/booking.png) Book tickets |
| ![My bookings](docs/screenshots/my-bookings.png) My bookings | ![Manage events](docs/screenshots/manage.png) Manage events |
| ![Add an event](docs/screenshots/event-form.png) Add an event | ![On a phone](docs/screenshots/phone-events.png) On a phone |

## Deploy

The web app and the API deploy together as one Vercel project. The API runs as a function (`api/index.js`), so both share one address.

1. Create a PostgreSQL database, for example on Neon.
2. Import the repository into Vercel. In the project's environment variables, set `DATABASE_URL`, `JWT_SECRET` (a long random string) and `ADMIN_PASSWORD`.
3. Deploy. The build creates the tables and the admin account, and adds the sample events.

To run the API as a long-lived server instead, `render.yaml` deploys it on Render. Then set `WEB_ORIGIN` there, and `VITE_API_URL` on the web app.

## My AI Usage

### Tools I used

Claude Code, running Claude Opus 5.5.

### How I used it

- **Planning:** I gave it the assessment and my choice of UI libraries. It proposed the rest of the stack and the build order, and I approved the plan.
- **Building:** It wrote the API, web app, tests and this README. For each API feature it wrote failing tests, ran them, committed them, and then wrote the code to make them pass.
- **Debugging:** It diagnosed a failed package install, caused by Windows' path length limit, and corrected layout faults it found in screenshots.

Every commit made with AI has a co-author trailer, and the chat history is in `prompts/`.

### My reflection

<!-- TODO before submitting: write this in your own words. How did AI change your workflow? What did you check or change yourself? What would you do differently? -->

## Credits

Interface components come from [shadcn/ui](https://ui.shadcn.com) and [React Bits](https://www.reactbits.dev). Icons are from [Lucide](https://lucide.dev).
