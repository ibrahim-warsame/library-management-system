# Library Management System

A NestJS + Prisma + PostgreSQL API for a library's book catalog.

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
