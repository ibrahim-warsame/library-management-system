# Contributions

## Team

I completed this capstone **solo** (Ibrahim Warsame, GitHub: [`ibrahim-warsame`](https://github.com/ibrahim-warsame)). There were no human teammates, so there is no peer-review history from other people in this repository, and none is implied. Every commit is under my account.

## How the work was done

I owned the project end to end: choosing the scope, deciding what to build, setting up the database and hosting accounts, running and checking the application, and submitting the assignment.

Two bugs fixed along the way:

- The first bookings implementation returned the whole user record, including the password hash. It now returns only `id`, `email` and `role`.
- Approving a borrow request left `dueDate` empty, so a late fine could never be calculated. Approval now sets a 14-day due date and takes a copy out of stock, and a return puts it back (covered by unit tests).

## Contribution log

| Area | Contributor | Where to look |
|---|---|---|
| Scope, direction, accounts (Neon, Vercel, GitHub), deployment decisions, final checks and submission | Ibrahim Warsame | Repository owner; all commits |
| API: auth, books, genres, users (Week 2) | Ibrahim Warsame | `api/src/auth`, `api/src/books`, `api/src/genres`, `api/src/users` |
| React client: catalog, search, book detail (Week 3) | Ibrahim Warsame | `client/src/pages`, `client/src/components` |
| Client state, login and register, protected routes (Week 4) | Ibrahim Warsame | `client/src/context`, `client/src/pages/LoginPage.jsx` |
| Borrow requests, fines, bookings, admin routes (Week 5) | Ibrahim Warsame | `api/src/borrow-requests`, `api/src/bookings` |
| Capstone: tests, admin dashboard, borrow flow, serverless deployment, documentation (Week 6) | Ibrahim Warsame | `api/test`, `client/src/pages/AdminPage.jsx`, `api/vercel.json`, `api/scripts/bundle.mjs`, `DEPLOYMENT.md` |

## Git history

Week 6 work was developed on feature branches and merged through pull requests: [#1](https://github.com/ibrahim-warsame/library-management-system/pull/1) (features, tests, deployment), [#2](https://github.com/ibrahim-warsame/library-management-system/pull/2) (this file) and [#3](https://github.com/ibrahim-warsame/library-management-system/pull/3) (cleanup). Because the project was solo, they were opened and merged from my account with no independent reviewer.

## Peer evaluation

Not applicable: there were no teammates to evaluate.
