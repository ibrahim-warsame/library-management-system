# The Reading Room - Library Management System

A full-stack library system: patrons browse the catalog, keep a reading list, request to borrow books and book study spaces; librarians approve loans, record returns (with automatic late fines) and see every booking. It is the Week 6 capstone of the PLP Academy Full Stack Software Engineering course.

**SDG alignment:** SDG 4 - Quality Education. Free access to books and quiet study space is a basic input to learning; this system makes a community library easier to run and easier to use.

## Live app

| | URL |
|---|---|
| Web app (React) | https://library-management-client-nine-tawny.vercel.app |
| API (NestJS) | https://library-management-api-seven.vercel.app |
| Source | https://github.com/ibrahim-warsame/library-management-system |

Try it without registering: sign in as the demo librarian `librarian@library.test` / `Librarian123!` (seeded by [`api/prisma/seed.ts`](api/prisma/seed.ts); a test account with no real data) to see the admin dashboard, or register a new account to use it as a patron. The API root has no page; try [`/books`](https://library-management-api-seven.vercel.app/books) or [`/spaces`](https://library-management-api-seven.vercel.app/spaces).

## Screenshots

| Catalog | Book detail and borrow request |
|---|---|
| ![Catalog](docs/screenshots/01-catalog.png) | ![Book detail with borrow request](docs/screenshots/02-book-detail.png) |
| **Reading list** | **Book a space** |
| ![Reading list](docs/screenshots/05-reading-list.png) | ![Space booking](docs/screenshots/06-space-booking.png) |
| **Librarian admin dashboard** | **Mobile** |
| ![Admin dashboard](docs/screenshots/07-librarian-admin.png) | ![Mobile catalog](docs/screenshots/08-mobile-catalog.png) |
| **Log in** | **Register** |
| ![Log in](docs/screenshots/03-login.png) | ![Register](docs/screenshots/04-register.png) |

## Features

**Patrons**
- Browse the catalog with debounced search, genre filter and sorting; loading, error and empty states.
- Book detail page with availability.
- Reading list kept in the browser and merged into the account on login.
- **Request to borrow** a book (requires login).
- **Book a study space** by date and time; double-booking the same space is rejected.

**Librarians** (role-protected)
- Admin dashboard listing every borrow request and booking.
- Approve or reject a borrow request. Approval sets a 14-day due date and takes a copy out of stock; marking it returned puts the copy back and **calculates the late fine automatically** (each started late day is charged).
- Manage books and genres through the API.

**Security and quality**
- Passwords hashed with bcrypt; JWT authentication; role guard (`@Roles('LIBRARIAN')`); login rate limited to 5 per minute.
- Input validation on every DTO (`class-validator`, unknown fields stripped).
- API responses never include password hashes.

**Advanced feature:** automated fine calculation tied to a stock-aware borrow lifecycle (`PENDING -> APPROVED -> RETURNED`), covered by unit tests ([`fine-calculator.ts`](api/src/borrow-requests/fine-calculator.ts), [`borrow-requests.service.ts`](api/src/borrow-requests/borrow-requests.service.ts)).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router 7, axios, Context + `useReducer` |
| Backend | NestJS 12 (ESM), Passport JWT, class-validator, @nestjs/throttler |
| Database | PostgreSQL (Neon) with Prisma 6 migrations |
| Tests | Vitest, supertest |
| Hosting | Vercel (two projects: `api/` as a serverless function, `client/` as a static site) |

## Project structure

```
api/        NestJS API (src/, prisma/, test/, vercel.json, scripts/bundle.mjs)
client/     React app (src/pages, src/components, src/context)
docs/       Screenshots and course notes
```

## API overview

| Method and path | Access | Purpose |
|---|---|---|
| `POST /auth/register`, `POST /auth/login` | public | Create a patron account; get a JWT |
| `GET /users/profile` | logged in | Current user |
| `GET /books`, `GET /books/:id` | public | Catalog with `search`, `genreId`, `page`, `limit` |
| `POST/PATCH/DELETE /books`, `/genres` | librarian | Manage the catalog |
| `GET /genres`, `GET /spaces` | public | Genres and bookable spaces |
| `POST /borrow-requests` | logged in | Ask to borrow a book |
| `GET /borrow-requests`, `PATCH /borrow-requests/:id` | librarian | Review, approve, mark returned |
| `POST /bookings` | logged in | Book a space (409 if the slot is taken) |
| `GET /bookings` | librarian | All bookings |

## Run it locally

Requirements: Node 22+ and a PostgreSQL database (a free [Neon](https://neon.com) project works).

```bash
git clone https://github.com/ibrahim-warsame/library-management-system.git
cd library-management-system

# API
cd api
cp .env.example .env          # set DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate deploy     # create tables
npx prisma db seed            # genres, books, spaces, demo librarian
npm run start:dev             # http://localhost:3000

# Client (new terminal)
cd client
npm install
npm run dev                   # http://localhost:5173  (reads VITE_API_URL from client/.env)
```

## Tests

```bash
cd api
npm test            # unit tests: fine calculator, borrow requests, bookings, books
npm run test:e2e    # HTTP flow: register, login, roles, borrowing, booking conflicts
```

The e2e test runs the real Nest app over HTTP with Prisma replaced by mock functions, so it needs no database. The deployed system was additionally exercised by hand against the live database (register, login, borrow, approve, return, double booking, role checks).

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for the exact steps and the problems solved along the way. Contributions are in [CONTRIBUTIONS.md](CONTRIBUTIONS.md).

## Known limitations

- Demo data and accounts are public test data; the database is a free tier and may pause when idle.
- Reading list is stored in the browser, not the database.
- The navigation bar does not hide links by role; protected pages and API routes enforce access instead.

---

# Weekly deliverables (course history)

## Week 5 Deliverables: Backend Transactions - Borrow Tracking, Space Booking & Admin Routes

| File | What it contains |
|---|---|
| [`api/prisma/schema.prisma`](api/prisma/schema.prisma) | `BorrowStatus` and `BookingStatus` enums plus `BorrowRequest`, `Space` and `Booking` models; migration in [`api/prisma/migrations/20261204120000_add_borrow_requests_spaces_bookings`](api/prisma/migrations/20261204120000_add_borrow_requests_spaces_bookings/migration.sql) |
| [`api/src/borrow-requests/`](api/src/borrow-requests) (`controller`, `service`, `module`, `dto/create-borrow-request.dto.ts`) | `POST /borrow-requests` creates a request for the logged-in user; `GET /borrow-requests` (librarian) lists them; `PATCH /borrow-requests/:id` (librarian-only) updates status and computes `fineAmount` when a book is returned late |
| [`api/src/bookings/`](api/src/bookings) (`controller`, `service`, `module`, `dto/create-booking.dto.ts`) | `POST /bookings` runs a Prisma `findFirst` overlap check and throws `ConflictException` if the space is already booked; `GET /bookings` (librarian) lists all bookings |
| [`api/src/borrow-requests/fine-calculator.ts`](api/src/borrow-requests/fine-calculator.ts) | Pure, typed `calculateFine(dueDate, returnDate, ratePerDay)` (each started late day is charged) |
| [`api/src/borrow-requests/fine-calculator.spec.ts`](api/src/borrow-requests/fine-calculator.spec.ts) | Passing tests for an on-time and a late return (`npm test` in `api/`) |

Admin routes are protected with `JwtAuthGuard` + `RolesGuard` + `@Roles('LIBRARIAN')`. Booking and borrow responses only expose `id`, `email` and `role` for users (never the password hash). `prisma/seed.ts` also seeds four bookable spaces.

## Week 4 Deliverables: State Management - Reading List, Auth Flow & Space Booking Form

| File | What it contains |
|---|---|
| [`client/src/context/ReadingListContext.jsx`](client/src/context/ReadingListContext.jsx) | `useReducer` handling `ADD_BOOK` / `REMOVE_BOOK` / `CLEAR_LIST`; persisted to and restored from `localStorage` |
| [`client/src/App.jsx`](client/src/App.jsx) | Wraps all routes in `<ReadingListProvider>`; adds `/login`, `/register` and a protected `/space-booking` route |
| [`client/src/pages/LoginPage.jsx`](client/src/pages/LoginPage.jsx), [`RegisterPage.jsx`](client/src/pages/RegisterPage.jsx) | Controlled forms posting to `/auth/login` and `/auth/register`; login stores the returned JWT in `localStorage` |
| [`client/src/components/ProtectedRoute.jsx`](client/src/components/ProtectedRoute.jsx) | Redirects to `/login` when no token is present; otherwise renders its children |
| [`client/src/pages/SpaceBookingPage.jsx`](client/src/pages/SpaceBookingPage.jsx) | Controlled form with a space dropdown and date / start time / end time inputs (the server endpoint arrives with the backend booking work) |
| [`client/src/components/Navbar.jsx`](client/src/components/Navbar.jsx) | Shows the current reading list count from `ReadingListContext` |

Books are added to / removed from the reading list with the button on the book detail page. Stretch: on login, the guest's reading list is merged into an account-specific `localStorage` entry.

## Week 3 Deliverables: React Frontend - Book Catalog, Search & Display

React (Vite) client in `client/`, talking to the NestJS API. Run it with `cd client && npm install && npm run dev` (API must be running on the URL in `client/.env`).

| File | What it contains |
|---|---|
| [`client/src/main.jsx`](client/src/main.jsx) | Wraps `<App />` in `<BrowserRouter>` |
| [`client/src/App.jsx`](client/src/App.jsx) | Routes for `/` (HomePage) and `/books/:id` (BookDetail) |
| [`client/src/pages/HomePage.jsx`](client/src/pages/HomePage.jsx) | Renders `BookGrid`, `SearchBar` and a genre filter together, holding the shared filter state (search, genreId, sort) |
| [`client/src/components/BookGrid.jsx`](client/src/components/BookGrid.jsx) | Fetches `GET /books` with `genreId`/`search` query params; handles loading (skeleton), error and empty states |
| [`client/src/components/BookCard.jsx`](client/src/components/BookCard.jsx) | Renders one book; used with `key={book.id}` when mapped |
| [`client/src/components/SearchBar.jsx`](client/src/components/SearchBar.jsx) | Debounces input (`setTimeout` + cleanup) before calling its `onSearch` prop |
| [`client/src/pages/BookDetail.jsx`](client/src/pages/BookDetail.jsx) | Reads `id` from `useParams()` and fetches `GET /books/:id` |
| [`client/.env`](client/.env) | `VITE_API_URL` pointing at the NestJS backend (`http://localhost:3000`) |

Core: responsive book grid, detail page, working genre filter, debounced search, loading/error/empty states. Stretch: sort control (title/author) and skeleton-loading UI.

## Week 2 Deliverables: Book API, Auth & Authorization

All Week 2 code is in `api/src/` and `docs/`:

| File | What it contains |
|---|---|
| [`api/src/genres/genres.controller.ts`](api/src/genres/genres.controller.ts), [`genres.service.ts`](api/src/genres/genres.service.ts), [`genres.module.ts`](api/src/genres/genres.module.ts) | Full Genre CRUD: create, findAll, findOne, update, remove (write routes restricted to LIBRARIAN) |
| [`api/src/books/dto/create-book.dto.ts`](api/src/books/dto/create-book.dto.ts), [`update-book.dto.ts`](api/src/books/dto/update-book.dto.ts) | class-validator decorators on title, author, isbn, totalCopies, genreId |
| [`api/src/books/books.controller.ts`](api/src/books/books.controller.ts) | `GET /books` reads `genreId`, `search`, `page`, `limit` via `@Query()`; POST/PATCH/DELETE use `@UseGuards(JwtAuthGuard, RolesGuard)` + `@Roles('LIBRARIAN')` |
| [`api/src/books/books.service.ts`](api/src/books/books.service.ts) | `findAll()` builds a Prisma `where` from genreId/search and applies `skip`/`take` pagination |
| [`api/src/auth/auth.controller.ts`](api/src/auth/auth.controller.ts), [`auth.service.ts`](api/src/auth/auth.service.ts), [`auth.module.ts`](api/src/auth/auth.module.ts) | `POST /auth/register` and `POST /auth/login`; passwords hashed with bcrypt before saving; login returns a JWT |
| [`api/src/auth/jwt.strategy.ts`](api/src/auth/jwt.strategy.ts), [`jwt-auth.guard.ts`](api/src/auth/jwt-auth.guard.ts) | JwtStrategy verifies tokens with `JWT_SECRET`; `JwtAuthGuard extends AuthGuard('jwt')` |
| [`api/src/auth/roles.decorator.ts`](api/src/auth/roles.decorator.ts), [`roles.guard.ts`](api/src/auth/roles.guard.ts) | `@Roles()` decorator plus a RolesGuard that checks `req.user.role` against the required roles |
| [`api/src/main.ts`](api/src/main.ts) | `app.useGlobalPipes(new ValidationPipe({ whitelist: true }))` and `app.enableCors()` |
| [`docs/postman_collection.json`](docs/postman_collection.json) | A request for every endpoint built this week (auth, users, genres, books) |
| [`api/src/users/users.controller.ts`](api/src/users/users.controller.ts) | Stretch: `GET /users/profile` reads the authenticated user with `@Req()`; login is rate-limited with `@nestjs/throttler` |

### Endpoints

| Method | Route | Access |
|---|---|---|
| POST | `/auth/register` | Public (always creates a PATRON) |
| POST | `/auth/login` | Public, max 5 attempts/min |
| GET | `/users/profile` | Any logged-in user |
| GET | `/genres`, `/genres/:id` | Public |
| POST / PATCH / DELETE | `/genres`, `/genres/:id` | LIBRARIAN |
| GET | `/books?genreId=&search=&page=&limit=`, `/books/:id` | Public |
| POST / PATCH / DELETE | `/books`, `/books/:id` | LIBRARIAN |

Setup for Week 2: add `JWT_SECRET` to `api/.env` (see `.env.example`), then `npx prisma db seed` creates a librarian account (`librarian@library.test`, password `Librarian123!`). Import `docs/postman_collection.json` into Postman and run "Login (librarian)" first; it saves the token for the protected requests.

## Week 1 Deliverables

Where each required file lives and what it contains. The migration has been applied to a hosted Supabase PostgreSQL database and the seed has been run against it.

| File | Requirement | What it contains |
|---|---|---|
| [`api/prisma/schema.prisma`](api/prisma/schema.prisma) | `Role` enum, `User`, `Genre`, `Book` with `genreId` FK | `enum Role { PATRON LIBRARIAN }`, `User.role Role`, `Genre`, and `Book` with `genreId Int` and `genre Genre @relation(fields: [genreId], references: [id])` (plus the stretch `Review` model) |
| [`api/prisma/seed.ts`](api/prisma/seed.ts) | 4+ genres, 15+ books | **5 genres** and **16 books** (Science Fiction 3, Fantasy 3, Mystery 3, Biography 3, Classic Literature 4) |
| [`api/src/prisma/prisma.service.ts`](api/src/prisma/prisma.service.ts) | Extends `PrismaClient`, implements `OnModuleInit`, calls `$connect()` | `class PrismaService extends PrismaClient implements OnModuleInit { async onModuleInit() { await this.$connect(); } }` |
| [`api/.env.example`](api/.env.example) | `DATABASE_URL` placeholder, no real credentials | `DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"` |
| `README.md` | "Schema Decisions" section | See [Schema Decisions](#schema-decisions) below |

Core schema excerpt (`api/prisma/schema.prisma`):

```prisma
enum Role {
  PATRON
  LIBRARIAN
}

model Genre {
  id    Int    @id @default(autoincrement())
  name  String @unique
  slug  String @unique
  books Book[]
}

model Book {
  id              Int    @id @default(autoincrement())
  title           String
  author          String
  isbn            String @unique
  totalCopies     Int    @default(1)
  availableCopies Int    @default(1)
  genreId         Int
  genre           Genre  @relation(fields: [genreId], references: [id])
}
```

## Setup

```bash
cd api
npm install
cp .env.example .env          # then put your hosted Postgres URL (Neon/Supabase) in DATABASE_URL
npx prisma migrate dev        # creates the tables and generates the typed client
npx prisma db seed            # inserts 5 genres and 16 books
npm run start:dev             # runs the API with auto-reload
```

`npx prisma studio` opens a GUI to browse the data.

## Schema Decisions

**Why `Book` references `Genre` instead of embedding it.**
Each `Book` stores only a `genreId` foreign key pointing at a row in the `Genre` table, rather than carrying a copy of the genre's name and slug inside the book record. I chose this because:

- **One source of truth.** A genre's name lives in exactly one row. Renaming "Sci-Fi" to "Science Fiction" is a single `UPDATE`, and every book reflects it immediately. With an embedded copy I would have to find and rewrite it on every book, and any I missed would silently disagree.
- **Genres are shared, many books per genre.** Genre is a one-to-many relationship (one `Genre` has many `Book`s). Embedding would duplicate the same genre data across dozens of books.
- **The database enforces validity.** The foreign key means a book cannot point at a genre that does not exist, and a genre that still has books cannot be deleted by accident. Embedded strings like `"Mistery"` would be accepted without complaint.
- **Genres are useful on their own.** Genres can be listed, created and queried independently (`GET /genres`, "all books in genre 2") without scanning every book.
- **Cheap to read back together.** When a book and its genre are needed together, Prisma's `include: { genre: true }` performs the join, so referencing costs very little at read time.

Other decisions:

- **`Role` enum (`PATRON`, `LIBRARIAN`)** on `User` means Postgres and TypeScript both reject any value other than PATRON or LIBRARIAN; it defaults to `PATRON`. `User` also stores a `password` (hashed, once auth is added).
- **`isbn` is `@unique`** so the same book cannot be catalogued twice; `Genre.name` and `Genre.slug` are unique for the same reason.
- **`totalCopies` and `availableCopies`** are separate so borrowing can later decrement availability without losing the size of the collection.
- **`Review` (stretch)** links a `User` to a `Book` with a `rating` and optional `comment`. `@@unique([bookId, userId])` allows one review per user per book, and deleting a book or user cascades to their reviews.

### Prisma vs. a document database

The biggest difference from modeling in a document database (like MongoDB) was that the question is no longer "what does one book document look like?" but "which table owns each fact?". In a document store the natural instinct is to nest the genre inside the book for fast single reads; in Prisma/Postgres the schema pushes me to normalize and let relations (`@relation`) plus `include` do the joining, with the database guaranteeing consistency.

## Project structure

```
api/
├── prisma/
│   ├── schema.prisma     # Role enum, User, Genre, Book, Review
│   └── seed.ts           # 5 genres, 16 books
└── src/
    ├── app.module.ts
    ├── main.ts
    └── prisma/
        ├── prisma.module.ts
        └── prisma.service.ts   # PrismaClient wrapped as an injectable provider
```
