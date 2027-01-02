## How to use
1.how to add books, ______ open nimo sa interface naay nakabutang books then click lang nimo,then naa kay makita na add book, tapos butang lang kag title, author, isbn, category,and so on.

2.how to borrow a book, ____  sa interface naay nakabutang borrowing then i click nimo,then select a member, select a book,then due date tapos click confirm loan.
 
3.how to return a book,  ______ adto lang ka sa borrowing a book then mark as returned.
 
 # Library Borrowing System

**ITPE 130 - Integrative Programming and Technologies 2 - Final Project**

A full-stack web application for a campus library. Librarians manage the book catalogue and members, lend books, track due dates, and record returns.

## Features

- **Books**: add, edit, delete, search (title/author/ISBN), filter by category and availability, paginate
- **Members**: add, edit, delete, search, view a member's borrowing history
- **Borrowing**: lend a book, change a due date, mark as returned, delete a record, filter by status (borrowed / overdue / returned)
- **Business rules**: copies are tracked automatically, a member can hold at most 3 books, books with no free copies cannot be borrowed, overdue status is calculated from the due date
- **Dashboard**: titles, copies on the shelf, active loans, overdue loans, members, latest activity
- Server-side validation (Zod) with field-level error messages shown in the forms
- Loading, error and empty states; confirmation before every delete; responsive layout

## Tech stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express 4, TypeScript, Zod (validation) |
| Database | MySQL (or MariaDB) with the Knex query builder |
| Frontend | React 18, TypeScript (TSX), React Router 6, Vite |
| Testing | Postman collection (`postman/`) |

## Project structure

```
library-system/
|-- server/            Express API
|   `-- src/
|       |-- routes/        books.ts, members.ts, borrows.ts, stats.ts
|       |-- middleware/    errorHandler.ts (centralized error handling)
|       |-- scripts/       initDb.ts (creates tables), seed.ts (sample data)
|       |-- schemas.ts     Zod validation rules
|       |-- types.ts       TypeScript interfaces
|       `-- config.ts      reads .env
|-- client/            React app
|   `-- src/
|       |-- pages/         Dashboard, BookList, BookForm, MemberList, MemberForm,
|       |                  MemberDetails, BorrowList, BorrowForm
|       |-- components/    reusable UI with typed props
|       |-- services/api.ts   the only file that calls fetch (configurable base URL)
|       `-- hooks/         useFetch, useDebounce, useDeleteDialog
|-- docs/              API.md, ERD.md, WIREFRAMES.md
`-- postman/           Library-API.postman_collection.json
```

## Setup

**Requirements:** Node.js 18+, MySQL 8 (or MariaDB 10.5+) running locally.

### 1. Backend

```bash
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env if your MySQL user/password is different
npm run db:init             # creates the database and tables
npm run db:extra            # creates reservations and fines tables
npm run db:seed             # optional: loads sample books, members and loans
npm run dev                 # API on http://localhost:5000
```

`.env` is listed in `.gitignore`, so it is **not** committed. Share `.env.example` instead.

| Variable | Meaning | Default |
|----------|---------|---------|
| `PORT` | API port | `5000` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |
| `DATABASE_URL` | `mysql://USER:PASSWORD@HOST:PORT/DATABASE` | `mysql://root:@localhost:3306/library_db` |
| `MAX_ACTIVE_LOANS` | Books one member may hold at once | `3` |

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env        # sets VITE_API_URL=http://localhost:5000/api
npm run dev                 # app on http://localhost:5173
```

### 3. Test the API

Import `postman/Library-API.postman_collection.json` into Postman (or Thunder Client) and run the collection. It includes requests for the CRUD flows and error cases (400, 404, 409) with status-code tests.

## Documentation

- [API documentation](docs/API.md): endpoints, request bodies, sample responses, status codes
- [Entity Relationship Diagram](docs/ERD.md)
- [Wireframes](docs/WIREFRAMES.md)

## Members and roles

| Member | Role | Main work |
|--------|------|-----------|
| Wendel T. Leopardas | Backend | Database setup, Express/Knex API, validation, borrow/book/member routes, error handling |
| Neljun Ortiz | Frontend | React pages/components, forms and validation display, API service integration, styling |

_Replace `[Member 2 Name]` and adjust the "Main work" lines to match each member's actual contributions (this should also match the GitHub commit history)._
