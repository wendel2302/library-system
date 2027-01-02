# API Documentation

Base URL: `http://localhost:5000/api` · All bodies are JSON.

## Status codes

| Code | Meaning |
|------|---------|
| 200 | OK (read / update succeeded) |
| 201 | Created |
| 204 | Deleted (no body) |
| 400 | Validation failed (see error format) |
| 404 | Record or route not found |
| 409 | Conflict (duplicate ISBN/email/student ID, no copies left, loan limit, already returned, record in use, fine already paid or still unpaid) |
| 500 | Unexpected server error |

**Validation error format (400)**

```json
{
  "message": "Validation failed",
  "errors": [
    { "field": "isbn", "message": "ISBN must be 10-17 characters (digits and hyphens only)" }
  ]
}
```

**Paginated list format**

```json
{ "data": [ ... ], "meta": { "page": 1, "limit": 10, "total": 8, "totalPages": 1 } }
```

---

## Books

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/books` | List books. Query: `search` (title/author/ISBN), `category`, `available` (`true`/`false`), `page`, `limit` |
| GET | `/books/categories` | Distinct categories |
| GET | `/books/:id` | One book |
| POST | `/books` | Create a book |
| PUT | `/books/:id` | Update a book |
| DELETE | `/books/:id` | Delete a book (409 if it has borrow records) |

**POST / PUT body**

```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "isbn": "978-0132350884",
  "category": "Programming",
  "total_copies": 3
}
```

**Sample response (201 / 200)**

```json
{
  "id": 1,
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "isbn": "978-0132350884",
  "category": "Programming",
  "total_copies": 3,
  "available_copies": 3,
  "created_at": "2026-12-18 13:11:13",
  "updated_at": "2026-12-18 13:11:13"
}
```

Notes: on PUT, `total_copies` cannot be lower than the number of copies currently borrowed (400).

---

## Members

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/members` | List members. Query: `search` (name/email/student ID), `page`, `limit` |
| GET | `/members/:id` | One member (includes `active_loans`) |
| POST | `/members` | Create a member |
| PUT | `/members/:id` | Update a member |
| DELETE | `/members/:id` | Delete a member (409 if they have borrow records) |

**POST / PUT body** (`phone` is optional)

```json
{
  "name": "Maria Santos",
  "email": "maria.santos@example.com",
  "student_id": "2023-0001",
  "phone": "09171234567"
}
```

**Sample response**

```json
{
  "id": 1,
  "name": "Maria Santos",
  "email": "maria.santos@example.com",
  "student_id": "2023-0001",
  "phone": "09171234567",
  "created_at": "2026-12-18 13:11:13",
  "updated_at": "2026-12-18 13:11:13",
  "active_loans": 2
}
```

---

## Borrow records

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/borrows` | List records. Query: `status` (`borrowed`/`overdue`/`returned`), `memberId`, `bookId`, `search`, `page`, `limit` |
| GET | `/borrows/:id` | One record |
| POST | `/borrows` | Borrow a book (copies −1) |
| PUT | `/borrows/:id` | Change the due date of an active loan |
| PATCH | `/borrows/:id/return` | Mark as returned (copies +1); creates one fine automatically if overdue |
| DELETE | `/borrows/:id` | Delete a record (gives the copy back if still active; 409 if it has unpaid fines) |

**POST body**

```json
{ "book_id": 1, "member_id": 1, "due_date": "2027-01-05" }
```

**PUT body**

```json
{ "due_date": "2027-01-12" }
```

**Sample response**

```json
{
  "id": 1,
  "book_id": 1,
  "member_id": 1,
  "borrowed_at": "2026-12-18 13:11:18",
  "due_date": "2027-01-05",
  "returned_at": null,
  "book_title": "Clean Code",
  "book_isbn": "978-0132350884",
  "member_name": "Maria Santos",
  "member_student_id": "2023-0001",
  "status": "borrowed"
}
```

Error cases for `POST /borrows`: `404` book/member not found · `409` no copies available · `409` member reached the loan limit · `400` due date in the past.
`PATCH /borrows/:id/return` also returns `"fine": { "id", "amount", "paid" }` when a late return creates a fine, or `"fine": null` when the book was returned on time.
`DELETE /borrows/:id` returns `409` if the record has unpaid fines (paid fines do not block deletion).

---

## Fines

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/fines` | List fines. Query: `paid` (`true`/`false`), `page`, `limit` |
| PATCH | `/fines/:id/pay` | Mark an unpaid fine as paid |

Fines are created automatically when an overdue borrow record is returned. `paid` is derived from `paid_at` (null = unpaid).

**Auto-fine rule:** `amount = overdue calendar days × FINE_RATE_PER_DAY` (in `.env`, default `5`, rounded to 2 decimals). Overdue days = `DATEDIFF(CURDATE(), due_date)` equivalent, minimum 1. Only one fine is created per borrow record (no double charge on repeated attempts).

**Sample response (GET /fines / PATCH /fines/:id/pay)**

```json
{
  "id": 1,
  "borrow_record_id": 3,
  "amount": 15,
  "reason": "Overdue by 3 days at 5 per day",
  "paid_at": null,
  "paid": false,
  "created_at": "2026-12-21 09:00:00",
  "due_date": "2026-12-18",
  "returned_at": "2026-12-21 09:00:00",
  "book_title": "Clean Code",
  "member_name": "Maria Santos",
  "member_student_id": "2023-0001"
}
```

Error cases: `400` invalid `paid` filter or id · `404` fine not found · `409` fine is already paid.

---

## Other

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stats` | Dashboard numbers |
| GET | `/health` | Health check |

```json
{ "totalTitles": 8, "availableCopies": 20, "totalMembers": 4, "activeLoans": 3, "overdueLoans": 1 }
```
