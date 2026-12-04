# Deployment

Both halves are deployed on Vercel as two separate projects, with PostgreSQL on Neon.

| Part | Folder | Vercel project | Live URL |
|---|---|---|---|
| API (NestJS) | `api/` | `library-management-api` | https://library-management-api-seven.vercel.app |
| Web app (React + Vite) | `client/` | `library-management-client` | https://library-management-client-nine-tawny.vercel.app |
| Database | - | Neon project, `production` branch | private |

## 1. Database (Neon)

1. Create a Neon project and copy its two connection strings: the **direct** one (host without `-pooler`) and the **pooled** one (host with `-pooler`).
2. Put the direct string in `api/.env` as `DATABASE_URL` for local work and migrations.
3. Apply the migrations and seed the data from the direct connection:

   ```bash
   cd api
   DATABASE_URL="<direct string>" npx prisma migrate deploy
   DATABASE_URL="<direct string>" npx prisma db seed
   ```

   `migrate deploy` applies the two committed migrations (`20261107000000_init` and `20261204120000_add_borrow_requests_spaces_bookings`). The seed adds 5 genres, 16 books, 4 spaces and a demo librarian.
4. The deployed API uses the **pooled** string, because serverless functions open many short-lived connections.

## 2. API on Vercel

Settings that matter (all in [`api/vercel.json`](api/vercel.json) and [`api/package.json`](api/package.json)):

- Root directory: `api`.
- Build command: `npx prisma generate && npm run build && node scripts/bundle.mjs`.
- The Nest app is wrapped as a serverless function: [`api/src/serverless.ts`](api/src/serverless.ts) builds the app once per warm instance and forwards each request to its Express server. [`api/api/index.js`](api/api/index.js) re-exports the bundled handler, and a rewrite sends every path to it. Local development still uses `src/main.ts`.
- Environment variables (Production): `DATABASE_URL` (pooled string) and `JWT_SECRET` (a long random value). They were added with `vercel env add`, reading the values from `api/.env` so they were never typed or printed.

Deploy:

```bash
cd api
vercel link --project library-management-api
vercel env add DATABASE_URL production
vercel env add JWT_SECRET production
vercel deploy --prod
```

## 3. Web app on Vercel

- Root directory: `client`, framework preset Vite, default build (`vite build`).
- Environment variable (Production): `VITE_API_URL=https://library-management-api-seven.vercel.app`. Vite bakes this in at build time, and a real environment variable takes precedence over the `localhost` value in `client/.env`.
- [`client/vercel.json`](client/vercel.json) rewrites every path to `index.html` so deep links such as `/login` and `/books/3` work with React Router.

```bash
cd client
vercel link --project library-management-client
vercel env add VITE_API_URL production
vercel deploy --prod
```

## 4. Verifying a deployment

```bash
curl https://library-management-api-seven.vercel.app/spaces        # 4 spaces
curl "https://library-management-api-seven.vercel.app/books?limit=2"
# log in as the demo librarian, then call a protected route with the token
curl -X POST https://library-management-api-seven.vercel.app/auth/login \
  -H "content-type: application/json" \
  -d '{"email":"librarian@library.test","password":"Librarian123!"}'
```

Open the web app, log in, add a book to the reading list, request to borrow it, then log in as the librarian and approve it on `/admin`.

## Issues we hit and how they were resolved

**1. The original database no longer existed.**
The Supabase project from earlier weeks had been paused or removed, and every query failed with `tenant/user ... not found`. We created a fresh Neon Postgres database, pointed `DATABASE_URL` at it and re-applied the migrations and seed from scratch, which also proved the migrations work on an empty database.

**2. `prisma migrate dev` could not generate the Week 5 migration.**
The schema engine errored without a reachable database. We generated the SQL offline with `prisma migrate diff --from-empty --to-schema-datamodel --script`, kept only the Week 5 statements (two enums, three tables, indexes, foreign keys) and committed that as a migration. `prisma migrate deploy` later applied it cleanly on Neon.

**3. Vercel returned 500 `FUNCTION_INVOCATION_FAILED` with `ERR_REQUIRE_ESM`.**
Nest 12 is ESM-only, but `@nestjs/throttler` and the Passport packages are CommonJS and `require()` it. This works on a local Node, but Vercel's Node wrapper does not support `require()` of an ES module, so the function crashed at start-up. Pinning Node with `"engines": {"node": "24.x"}` did not change the result. The fix was to bundle the compiled app into one ESM file with esbuild ([`api/scripts/bundle.mjs`](api/scripts/bundle.mjs)), so nothing is `require()`d at run time. We checked the bundle locally (register validation returns 400, an unauthenticated write returns 401) before redeploying.

**4. Native and generated code cannot be bundled.**
`bcrypt` is a native addon and Prisma ships a query-engine binary, so both are kept external and listed in `functions.includeFiles` so Vercel packages them. The Prisma generator also needs `binaryTargets = ["native", "rhel-openssl-3.0.x"]` so the Linux engine Vercel runs on is generated.

**5. Deep links 404 on the static site.**
Reloading `/login` failed because only `index.html` exists. The rewrite in `client/vercel.json` fixes it.

**6. The client called `localhost` in production.**
`client/.env` contains `VITE_API_URL=http://localhost:3000`. Setting `VITE_API_URL` in the Vercel project overrides it at build time; we confirmed the built bundle contains the live API URL and no `localhost:3000`.

**7. A reviewed code path leaked more than it should.**
The first bookings implementation returned the whole user row, including the password hash. It now selects only `id`, `email` and `role`.

**8. Approving a loan did not start it.**
Approval left `dueDate` empty, so a late return could never be fined. Approval now sets a 14-day due date and takes a copy out of stock, and a return restores it. Unit tests cover both.

## Secrets

`.env` files are git-ignored. `DATABASE_URL` and `JWT_SECRET` exist only in `api/.env` on the developer machine and as Vercel project environment variables. `api/.env.example` documents the names.
