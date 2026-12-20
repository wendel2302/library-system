# Entity Relationship Diagram

Paste the diagram below into https://mermaid.live to export it as PNG/SVG for your slides.
GitHub also renders it automatically.

```mermaid
erDiagram
    MEMBERS ||--o{ BORROW_RECORDS : "borrows (1 to many)"
    BOOKS   ||--o{ BORROW_RECORDS : "is borrowed in (1 to many)"

    BOOKS {
        int id PK
        varchar title
        varchar author
        varchar isbn UK
        varchar category
        int total_copies
        int available_copies
        timestamp created_at
        timestamp updated_at
    }
    MEMBERS {
        int id PK
        varchar name
        varchar email UK
        varchar student_id UK
        varchar phone
        timestamp created_at
        timestamp updated_at
    }
    BORROW_RECORDS {
        int id PK
        int book_id FK
        int member_id FK
        datetime borrowed_at
        date due_date
        datetime returned_at "NULL until returned"
    }
```

## Relationships

| Parent | Child | Type | Rule |
|--------|-------|------|------|
| `members` | `borrow_records` | one-to-many | One member has many borrow records. FK `member_id`, `ON DELETE RESTRICT`. |
| `books` | `borrow_records` | one-to-many | One book appears in many borrow records. FK `book_id`, `ON DELETE RESTRICT`. |

`borrow_records` is also the junction table that links the many-to-many relationship between books and members.

## Business rules enforced by the API

- `available_copies` goes down by 1 when a book is borrowed and up by 1 when it is returned (done inside a database transaction).
- A member can hold at most `MAX_ACTIVE_LOANS` (default 3) unreturned books.
- A book with no available copies cannot be borrowed.
- Books and members that have borrow records cannot be deleted (409).
- **Status is derived, not stored:** `returned` if `returned_at` is set, `overdue` if `due_date` is before today, otherwise `borrowed`.
