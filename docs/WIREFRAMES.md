# Wireframes

Simple page wireframes for the Library Borrowing System (desktop layout; mobile stacks vertically).

## 1. Dashboard (`/`)

```text
+--------------------------------------------------------------+
| Library                                    Books Members ... |
+--------------------------------------------------------------+
| Dashboard                               [Borrow a book]      |
| What is on the shelves and what is out on loan.              |
|                                                              |
| [ Book titles ] [ Copies on shelf ] [ Active loans ]         |
| [  8          ] [  20             ] [  3           ]         |
| [ Overdue     ] [ Members         ]                          |
| [  1          ] [  4              ]                          |
|                                                              |
| Latest borrowing activity                        [View all]  |
| ------------------------------------------------------------ |
| Book        Member      Borrowed  Due     Returned  Status   |
| Clean Code  Maria S.    2026-...  2027-..  -      Borrowed  |
|                                      [Edit due] [Return] ... |
+--------------------------------------------------------------+
```

## 2. Books List (`/books`)

```text
+--------------------------------------------------------------+
| Books                                      [+ Add book]      |
| [ Search title/author/ISBN ] [Category v] [Availability v]   |
| ------------------------------------------------------------ |
| Title       Author      ISBN          Cat.     Avail  Actions |
| Clean Code  R. Martin   978-...      Prog.    2/3    Edit Del|
| ...                                                          |
| < Prev  Page 1 of 2  Next >                                  |
+--------------------------------------------------------------+
```

## 3. Book Form (`/books/new`, `/books/:id/edit`)

```text
+--------------------------------------------------------------+
| Add book / Edit book                                         |
| ------------------------------------------------------------ |
| Title:      [______________________________]                 |
| Author:     [______________________________]                 |
| ISBN:       [___________]  Category: [__________]            |
| Total copies: [__]                                           |
| (field errors shown under inputs; server errors shown above) |
|                                      [Cancel] [Save/Add]     |
+--------------------------------------------------------------+
```

## 4. Members List (`/members`)

```text
+--------------------------------------------------------------+
| Members                                    [+ Add member]    |
| [ Search name/email/student ID ]                              |
| ------------------------------------------------------------ |
| Name        Student ID   Email           Phone   Loans Action|
| Maria S.    2023-0001    maria@...       09..    2    Edit Del|
| ...                                                          |
| < Prev  Page 1 of 1  Next >                                  |
+--------------------------------------------------------------+
```

## 5. Member Form (`/members/new`, `/members/:id/edit`)

```text
+--------------------------------------------------------------+
| Add member / Edit member                                     |
| ------------------------------------------------------------ |
| Full name:  [______________________________]                 |
| Student ID: [__________]  Email: [________________]          |
| Phone (optional): [______________]                           |
|                                      [Cancel] [Save/Add]     |
+--------------------------------------------------------------+
```

## 6. Member Details (`/members/:id`)

```text
+--------------------------------------------------------------+
| Maria Santos                      [Edit member] [Borrow book] |
| Student ID 2023-0001                                         |
| ------------------------------------------------------------ |
| Email: maria@...   Phone: 09..   Active loans: 2             |
|                                                              |
| Borrowing history                                            |
| ------------------------------------------------------------ |
| Book        Borrowed  Due     Returned  Status   Actions     |
| Clean Code  ...       ...     -         Borrowed  Edit/Ret/Del|
+--------------------------------------------------------------+
```

## 7. Borrow List (`/borrows`)

```text
+--------------------------------------------------------------+
| Borrowing                                  [Borrow a book]   |
| [All] [Borrowed] [Overdue] [Returned]  [Search...]           |
| ------------------------------------------------------------ |
| Book     Member     Borrowed Due    Returned Status  Actions |
| ...      ...        ...      ...    ...      Overdue Edit/Ret|
| < Prev  Page 1 of 1  Next >                                  |
+--------------------------------------------------------------+
```

## 8. Borrow Form (`/borrows/new`)

```text
+--------------------------------------------------------------+
| Borrow a book                                                |
| Each member can hold up to 3 books at a time.                |
| ------------------------------------------------------------ |
| Member:  [ Select a member v ]                               |
| Book:    [ Select a book v ]  (available copies shown)       |
| Due date:[ yyyy-mm-dd ]                                      |
|                                      [Cancel] [Confirm loan] |
+--------------------------------------------------------------+
```

## 9. Fines List (`/fines`)

```text
+--------------------------------------------------------------+
| Fines                                                        |
| [All] [Unpaid] [Paid]                                        |
| ------------------------------------------------------------ |
| Book   Member   Due     Reason       Amount  Status  Actions |
| ...    ...      2026-.. Overdue 3d   ₱15.00  Unpaid  [Pay]   |
| < Prev  Page 1 of 1  Next >                                  |
| (Mark as paid opens a confirmation dialog)                   |
+--------------------------------------------------------------+
```

## 10. Confirmation / Validation States

```text
Delete confirmation modal:
+--------------------------------------+
| Delete this book?                    |
| "Clean Code" will be removed...      |
|                [Cancel] [Delete]     |
+--------------------------------------+

Validation error (form):
  ISBN: [abc]
        ^ "ISBN must be 10-17 characters..."
```
