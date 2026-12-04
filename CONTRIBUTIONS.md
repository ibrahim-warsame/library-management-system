# Contributions

## Team

This capstone was completed **solo** by **Ibrahim Warsame** (GitHub: [`ibrahim-warsame`](https://github.com/ibrahim-warsame)). There were no human teammates, so there is no peer-review history from other people in this repository, and none is implied. Every commit is under Ibrahim's account.

## How the work was done

Ibrahim owned the project end to end: choosing the scope, deciding what to build, setting up the database and hosting accounts, running and checking the application, and submitting the assignment.

**AI coding assistants were used to write much of the code**, working under Ibrahim's direction through command-line coding agents. They were used for planning, drafting modules, writing tests, fixing build and deployment problems, and drafting documentation. They are disclosed here so this record is honest about how the project was built: the code is not hand-typed by one person, and the assistants did a large share of the typing.

To keep their work from colliding, tasks were split by file ownership (for example, one assistant owned the borrow-request module and tests, another owned the client pages). Output was reviewed before it was committed and some of it was changed. Two examples of problems found in review and fixed:

- The first bookings implementation returned the whole user record, including the password hash. It now returns only `id`, `email` and `role`.
- Approving a borrow request left `dueDate` empty, so a late fine could never be calculated. Approval now sets a 14-day due date and takes a copy out of stock, and a return puts it back (covered by unit tests).

## Contribution log

| Area | Contributor | Where to look |
|---|---|---|
| Scope, direction, accounts (Neon, Vercel, GitHub), deployment decisions, final checks and submission | Ibrahim Warsame | Repository owner; all commits |
| API: auth, books, genres, users (Week 2) | Ibrahim Warsame, with AI assistance | `api/src/auth`, `api/src/books`, `api/src/genres`, `api/src/users` |
| React client: catalog, search, book detail (Week 3) | Ibrahim Warsame, with AI assistance | `client/src/pages`, `client/src/components` |
| Client state, login and register, protected routes (Week 4) | Ibrahim Warsame, with AI assistance | `client/src/context`, `client/src/pages/LoginPage.jsx` |
| Borrow requests, fines, bookings, admin routes (Week 5) | Ibrahim Warsame, with AI assistance | `api/src/borrow-requests`, `api/src/bookings` |
| Capstone: tests, admin dashboard, borrow flow, serverless deployment, documentation (Week 6) | Ibrahim Warsame, with AI assistance | `api/test`, `client/src/pages/AdminPage.jsx`, `api/vercel.json`, `api/scripts/bundle.mjs`, `DEPLOYMENT.md` |

## Git history

Week 6 work was developed on a feature branch and merged through a pull request ([#1](https://github.com/ibrahim-warsame/library-management-system/pull/1)). Because the project was solo, that pull request was opened and merged by the same person and had no independent reviewer.

## Peer evaluation

Not applicable: there were no teammates to evaluate.
