# Test report

Run on 11 December 2026 with Node.js 24 on Windows. All tests pass.

## API, with coverage

```text
Coverage enabled with v8

  test/infrastructure.spec.ts > jwtSecret > uses the configured secret 5ms
  test/infrastructure.spec.ts > jwtSecret > refuses to start in production without one 2ms
  test/login.spec.ts > POST /api/auth/login > returns a token and profile for the right password 236ms
  test/login.spec.ts > POST /api/auth/login > gives the same answer for a wrong password 122ms
  test/login.spec.ts > POST /api/auth/login > gives the same answer for an unknown email 78ms
  test/register.spec.ts > POST /api/auth/register > creates the account and returns a token with the public profile 163ms
  test/register.spec.ts > POST /api/auth/register > never stores the plain password 72ms
  test/login.spec.ts > POST /api/auth/login > rejects an incomplete form 80ms
  test/register.spec.ts > POST /api/auth/register > rejects an email that is already registered, ignoring case 136ms
  test/register.spec.ts > POST /api/auth/register > ignores an attempt to register as an admin 69ms
  test/register.spec.ts > POST /api/auth/register > rejects missing name 40ms
  test/register.spec.ts > POST /api/auth/register > rejects invalid email 43ms
  test/register.spec.ts > POST /api/auth/register > rejects short password 29ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > returns the booking with its total and event 464ms
  test/manage-events.spec.ts > Managing an event > PUT /api/events/:id > changes the details 473ms
  test/list-events.spec.ts > Finding events > GET /api/events > lists upcoming events, soonest first 517ms
  test/manage-events.spec.ts > Managing an event > PUT /api/events/:id > allows changing a single field 270ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > takes the tickets from the seats available 298ms
  test/create-event.spec.ts > POST /api/events > lets an admin add an event 301ms
  test/list-events.spec.ts > Finding events > GET /api/events > leaves out events that have started 330ms
  test/manage-events.spec.ts > Managing an event > PUT /api/events/:id > never changes the seats, which only move through bookings and add-seats 274ms
  test/create-event.spec.ts > POST /api/events > refuses a visitor without a token 151ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > allows booking every last seat 297ms
  test/create-event.spec.ts > POST /api/events > refuses a forged token 159ms
  test/list-events.spec.ts > Finding events > GET /api/events > needs a login 320ms
  test/manage-events.spec.ts > Managing an event > PUT /api/events/:id > keeps its own code without a conflict 278ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > rejects 0 tickets and keeps the seats 285ms
  test/create-event.spec.ts > POST /api/events > refuses a normal user 227ms
  test/my-bookings.spec.ts > My bookings > GET /api/bookings/me > is empty at first 539ms
  test/create-event.spec.ts > POST /api/events > refuses an event code that already exists, ignoring case 163ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by part of a name, ignoring case 301ms
  test/manage-events.spec.ts > Managing an event > PUT /api/events/:id > refuses a code used by another event 281ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > rejects -1 tickets and keeps the seats 274ms
  test/create-event.spec.ts > POST /api/events > rejects blank name 150ms
  test/manage-events.spec.ts > Managing an event > PUT /api/events/:id > refuses a start time in the past 263ms
  test/create-event.spec.ts > POST /api/events > rejects missing code 124ms
  test/my-bookings.spec.ts > My bookings > GET /api/bookings/me > lists only my bookings, newest first 458ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by part of a venue 298ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > rejects 1.5 tickets and keeps the seats 277ms
  test/create-event.spec.ts > POST /api/events > rejects blank venue 153ms
  test/manage-events.spec.ts > Managing an event > PUT /api/events/:id > refuses an empty change 259ms
  test/create-event.spec.ts > POST /api/events > rejects unknown category 131ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by category 308ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > rejects 2 tickets and keeps the seats 281ms
  test/create-event.spec.ts > POST /api/events > rejects invalid date 146ms
  test/manage-events.spec.ts > Managing an event > PUT /api/events/:id > refuses an invalid value 254ms
  test/my-bookings.spec.ts > My bookings > GET /api/bookings/me > shows everything needed to display a booking 399ms
  test/create-event.spec.ts > POST /api/events > rejects negative price 127ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > rejects null tickets and keeps the seats 272ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by start of a date range 308ms
  test/create-event.spec.ts > POST /api/events > rejects price with fractions of a cent 146ms
  test/manage-events.spec.ts > Managing an event > PUT /api/events/:id > refuses an invalid id 257ms
  test/create-event.spec.ts > POST /api/events > rejects fractional seats 128ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > rejects undefined tickets and keeps the seats 274ms
  test/my-bookings.spec.ts > My bookings > GET /api/bookings/me > needs a login 362ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by end of a date range, including that whole day 307ms
  test/create-event.spec.ts > POST /api/events > rejects negative seats 141ms
  test/manage-events.spec.ts > Managing an event > PUT /api/events/:id > reports an unknown event 279ms
  test/create-event.spec.ts > POST /api/events > rejects seats beyond the database limit 132ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > rejects 1e+30 tickets and keeps the seats 277ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by exact times 309ms
  test/manage-events.spec.ts > Managing an event > PUT /api/events/:id > refuses a normal user 251ms
  test/create-event.spec.ts > POST /api/events > refuses a start time that is not in the future 139ms
  test/my-bookings.spec.ts > My bookings > POST /api/bookings/:id/cancel > marks the booking as cancelled and returns its seats 423ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > rejects more tickets than seats and keeps the seats 273ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by price range, including both ends 287ms
  test/manage-events.spec.ts > Managing an event > DELETE /api/events/:id > removes the event from the list 259ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > says when the event is sold out 254ms
  test/my-bookings.spec.ts > My bookings > POST /api/bookings/:id/cancel > refuses to cancel twice and returns the seats only once 394ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by several filters together 267ms
  test/manage-events.spec.ts > Managing an event > DELETE /api/events/:id > refuses while people hold tickets for it 254ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > rejects an event from the moment it starts 231ms
  test/manage-events.spec.ts > Managing an event > DELETE /api/events/:id > keeps the history when every booking was cancelled 249ms
  test/my-bookings.spec.ts > My bookings > POST /api/bookings/:id/cancel > cancels once even when requests arrive together 371ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by nothing that matches 287ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > keeps the price paid when the event price changes later 261ms
  test/manage-events.spec.ts > Managing an event > DELETE /api/events/:id > allows deleting an event that is over, even with bookings 261ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by no filters 318ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > calculates money exactly 298ms
  test/my-bookings.spec.ts > My bookings > POST /api/bookings/:id/cancel > refuses to cancel someone else's booking 473ms
  test/manage-events.spec.ts > Managing an event > DELETE /api/events/:id > cannot delete twice 298ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > never oversells when many people book at once 360ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by empty filters 323ms
  test/manage-events.spec.ts > Managing an event > DELETE /api/events/:id > cannot update a deleted event 261ms
  test/my-bookings.spec.ts > My bookings > POST /api/bookings/:id/cancel > refuses from the moment the event starts 363ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by a literal percent sign 290ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > reports an unknown event 288ms
  test/manage-events.spec.ts > Managing an event > DELETE /api/events/:id > reports an unknown event 279ms
  test/my-bookings.spec.ts > My bookings > POST /api/bookings/:id/cancel > reports an unknown booking 370ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > finds by a literal underscore 306ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > reports a deleted event 266ms
  test/manage-events.spec.ts > Managing an event > DELETE /api/events/:id > refuses a normal user 232ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > rejects unknown category 267ms
  test/book-tickets.spec.ts > POST /api/events/:id/book > needs a login 221ms
  test/my-bookings.spec.ts > My bookings > POST /api/bookings/:id/cancel > needs a login 333ms
  test/manage-events.spec.ts > Managing an event > POST /api/events/:id/add-seats > adds to the seats available 229ms
  test/manage-events.spec.ts > Managing an event > POST /api/events/:id/add-seats > rejects 0 seats and changes nothing 209ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > rejects bad date 228ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > rejects bad price 209ms
  test/manage-events.spec.ts > Managing an event > POST /api/events/:id/add-seats > rejects -5 seats and changes nothing 186ms
  test/manage-events.spec.ts > Managing an event > POST /api/events/:id/add-seats > rejects 1.5 seats and changes nothing 202ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > rejects reversed prices 217ms
  test/infrastructure.spec.ts > local database > keeps its data after a restart 15419ms
  test/infrastructure.spec.ts > isUniqueViolation > ignores unrelated failures 1ms
  test/infrastructure.spec.ts > Clock > tells the real time 0ms
  test/manage-events.spec.ts > Managing an event > POST /api/events/:id/add-seats > rejects 50 seats and changes nothing 201ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > rejects reversed dates 225ms
  test/manage-events.spec.ts > Managing an event > POST /api/events/:id/add-seats > rejects null seats and changes nothing 211ms
  test/list-events.spec.ts > Finding events > GET /api/events/search > needs a login 229ms
  test/manage-events.spec.ts > Managing an event > POST /api/events/:id/add-seats > rejects undefined seats and changes nothing 200ms
  test/manage-events.spec.ts > Managing an event > POST /api/events/:id/add-seats > reports an unknown event 179ms
  test/manage-events.spec.ts > Managing an event > POST /api/events/:id/add-seats > refuses a normal user 174ms

 Test Files  8 passed (8)
      Tests  112 passed (112)
   Start at  23:19:16
   Duration  19.26s (tests 78%, import 19%, transform 2%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   95.35 |    87.39 |   93.81 |   95.81 |                   
  src/auth          |   98.38 |    85.71 |     100 |   98.14 |                   
  admin.guard.ts   |     100 |    83.33 |     100 |     100 | 5                 
  auth.service.ts  |   93.75 |       75 |     100 |   93.33 | 22                
  ...auth.guard.ts |     100 |       90 |     100 |     100 | 8                 
  src/bookings      |   96.66 |    84.61 |     100 |     100 |                   
  ...controller.ts |     100 |       50 |     100 |     100 | 8                 
  ...repository.ts |      95 |       75 |     100 |     100 | 93                
  ...gs.service.ts |   96.77 |       90 |     100 |     100 | 34,45             
  src/common        |     100 |       75 |     100 |     100 |                   
  ...ation.pipe.ts |     100 |       75 |     100 |     100 | 9                 
  src/database      |   78.04 |       75 |    62.5 |   77.14 |                   
  ...ase.module.ts |   85.71 |      100 |      75 |   85.71 | 10                
  database.ts      |    62.5 |    57.14 |      40 |   61.53 | 25-28,42          
  schema.ts        |   85.71 |      100 |   66.66 |   83.33 | 43-44             
  src/events        |   98.88 |    93.61 |     100 |   98.68 |                   
  ...controller.ts |     100 |       50 |     100 |     100 | 16                
  ...ts.service.ts |   96.42 |    85.71 |     100 |   95.23 | 55                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 95.35% ( 267/280 )
Branches     : 87.39% ( 104/119 )
Functions    : 93.81% ( 91/97 )
Lines        : 95.81% ( 229/239 )
================================================================================
```

## Web app

```text
src/App.test.tsx > Logging in > asks visitors to log in first 125ms
  src/App.test.tsx > Logging in > opens the events after logging in 393ms
  src/App.test.tsx > Logging in > shows why a login failed 311ms
  src/App.test.tsx > Logging in > checks the registration form before sending it 110ms
  src/App.test.tsx > Logging in > returns to the login page when the session has expired 41ms
  src/App.test.tsx > Browsing events > disables booking for a sold out event 34ms
  src/App.test.tsx > Browsing events > disables booking for an event that has started 34ms
  src/App.test.tsx > Browsing events > searches as the user types 397ms
  src/App.test.tsx > Browsing events > filters by category 384ms
  src/App.test.tsx > Browsing events > offers a retry when events cannot load 47ms
  src/App.test.tsx > Booking > books the chosen number of tickets 208ms
  src/App.test.tsx > Booking > does not allow 0 tickets 169ms
  src/App.test.tsx > Booking > does not allow 21 tickets 159ms
  src/App.test.tsx > Booking > does not allow 1.5 tickets 161ms
  src/App.test.tsx > Booking > shows why a booking was refused 136ms
  src/App.test.tsx > My bookings > offers Cancel only for confirmed upcoming bookings 29ms
  src/App.test.tsx > My bookings > cancels after confirmation 89ms
  src/App.test.tsx > My bookings > explains when there are none 20ms
  src/App.test.tsx > Managing events > is hidden from normal users 29ms
  src/App.test.tsx > Managing events > adds an event 589ms
  src/App.test.tsx > Managing events > updates an event without touching its seats 232ms
  src/App.test.tsx > Managing events > adds seats 179ms
  src/App.test.tsx > Managing events > deletes after confirmation 136ms

 Test Files  1 passed (1)
      Tests  23 passed (23)
   Start at  23:19:40
   Duration  8.72s (tests 48%, environment 23%, import 20%, setup 5%, transform 3%)
```

## End to end

```text
Running 3 tests using 1 worker

  ok 1 e2e\journeys.spec.ts:17:1  a visitor registers, finds an event, books it and cancels (15.3s)
  ok 2 e2e\journeys.spec.ts:56:1  an admin adds, edits, extends and deletes an event (8.4s)
  ok 3 e2e\journeys.spec.ts:98:1  every page fits a phone (10.3s)

  3 passed (1.1m)
```
