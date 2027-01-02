import { Router } from 'express';
import { Knex } from 'knex';
import { config } from '../config';
import { db } from '../db';
import { borrowInput, borrowQuery, borrowUpdateInput, idParam } from '../schemas';
import { Book, BorrowRecordRow, BorrowRecordView, BorrowReturnView, FineRow, Member } from '../types';
import { createOverdueFineIfNeeded } from '../utils/fines';
import { HttpError } from '../utils/httpError';
import { asyncHandler, buildMeta, countRows, likePattern } from '../utils/helpers';

const router = Router();

// A record is "overdue" when it is not returned and its due date is before today.
const STATUS_SQL = `CASE
  WHEN br.returned_at IS NOT NULL THEN 'returned'
  WHEN br.due_date < CURDATE() THEN 'overdue'
  ELSE 'borrowed' END`;

function viewQuery(): Knex.QueryBuilder {
  return db('borrow_records as br')
    .join('books as b', 'b.id', 'br.book_id')
    .join('members as m', 'm.id', 'br.member_id');
}

const viewColumns = [
  'br.id',
  'br.book_id',
  'br.member_id',
  'br.borrowed_at',
  'br.due_date',
  'br.returned_at',
  'b.title as book_title',
  'b.isbn as book_isbn',
  'm.name as member_name',
  'm.student_id as member_student_id',
];

async function findView(id: number): Promise<BorrowRecordView | undefined> {
  return viewQuery()
    .select(...viewColumns, db.raw(`${STATUS_SQL} AS status`))
    .where('br.id', id)
    .first();
}

// GET /api/borrows?status=&memberId=&bookId=&search=&page=1&limit=10
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = borrowQuery.parse(req.query);
    const query = viewQuery();

    if (q.status === 'returned') query.whereNotNull('br.returned_at');
    if (q.status === 'borrowed') query.whereNull('br.returned_at').whereRaw('br.due_date >= CURDATE()');
    if (q.status === 'overdue') query.whereNull('br.returned_at').whereRaw('br.due_date < CURDATE()');
    if (q.memberId) query.where('br.member_id', q.memberId);
    if (q.bookId) query.where('br.book_id', q.bookId);
    if (q.search) {
      const pattern = likePattern(q.search);
      query.where((w) => w.where('b.title', 'like', pattern).orWhere('m.name', 'like', pattern).orWhere('m.student_id', 'like', pattern));
    }

    const total = await countRows(query);
    const data: BorrowRecordView[] = await query
      .clone()
      .select(...viewColumns, db.raw(`${STATUS_SQL} AS status`))
      .orderBy('br.id', 'desc')
      .limit(q.limit)
      .offset((q.page - 1) * q.limit);

    res.json({ data, meta: buildMeta(total, q.page, q.limit) });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const record = await findView(id);
    if (!record) throw new HttpError(404, 'Borrow record not found');
    res.json(record);
  }),
);

// POST /api/borrows  -> borrow a book (decreases available copies)
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const input = borrowInput.parse(req.body);

    const newId = await db.transaction(async (trx) => {
      const book = await trx<Book>('books').where({ id: input.book_id }).forUpdate().first();
      if (!book) throw new HttpError(404, 'Book not found');

      const member = await trx<Member>('members').where({ id: input.member_id }).first();
      if (!member) throw new HttpError(404, 'Member not found');

      if (book.available_copies < 1) {
        throw new HttpError(409, 'No copies of this book are currently available');
      }

      const activeLoans = await countRows(trx('borrow_records').where({ member_id: input.member_id }).whereNull('returned_at'));
      if (activeLoans >= config.maxActiveLoans) {
        throw new HttpError(409, `This member already has ${config.maxActiveLoans} active loans (the maximum)`);
      }

      const [id] = await trx<BorrowRecordRow>('borrow_records').insert({
        book_id: input.book_id,
        member_id: input.member_id,
        due_date: input.due_date,
      });
      await trx<Book>('books').where({ id: input.book_id }).decrement('available_copies', 1);
      return id;
    });

    res.status(201).json(await findView(newId as number));
  }),
);

// PUT /api/borrows/:id  -> extend or change the due date of an active loan
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const input = borrowUpdateInput.parse(req.body);

    const record = await db<BorrowRecordRow>('borrow_records').where({ id }).first();
    if (!record) throw new HttpError(404, 'Borrow record not found');
    if (record.returned_at) throw new HttpError(409, 'A returned record cannot be edited');

    await db<BorrowRecordRow>('borrow_records').where({ id }).update({ due_date: input.due_date });
    res.json(await findView(id));
  }),
);

// PATCH /api/borrows/:id/return  -> mark as returned (increases available copies)
router.patch(
  '/:id/return',
  asyncHandler(async (req, res) => {
    const { id } = idParam.parse(req.params);

    const createdFineId = await db.transaction(async (trx) => {
      const record = await trx<BorrowRecordRow>('borrow_records').where({ id }).forUpdate().first();
      if (!record) throw new HttpError(404, 'Borrow record not found');
      if (record.returned_at) throw new HttpError(409, 'This book was already returned');

      await trx<BorrowRecordRow>('borrow_records').where({ id }).update({ returned_at: trx.fn.now() as unknown as string });
      await trx<Book>('books').where({ id: record.book_id }).increment('available_copies', 1);
      // If the book was late, create one fine in the same transaction.
      return createOverdueFineIfNeeded(trx, record);
    });

    const recordView = await findView(id);
    if (!recordView) throw new HttpError(404, 'Borrow record not found');
    const fine = createdFineId ? await db<FineRow>('fines').where({ id: createdFineId }).first() : undefined;
    const body: BorrowReturnView = {
      ...recordView,
      fine: fine ? { id: fine.id, amount: Number(fine.amount), paid: fine.paid_at !== null } : null,
    };
    res.json(body);
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = idParam.parse(req.params);

    await db.transaction(async (trx) => {
      const record = await trx<BorrowRecordRow>('borrow_records').where({ id }).forUpdate().first();
      if (!record) throw new HttpError(404, 'Borrow record not found');

      // Do not let ON DELETE CASCADE silently erase unpaid fines.
      const unpaidFines = await countRows(trx('fines').where({ borrow_record_id: id }).whereNull('paid_at'));
      if (unpaidFines > 0) {
        throw new HttpError(409, 'This borrow record has unpaid fines and cannot be deleted');
      }

      // Deleting an active loan gives the copy back to the shelf.
      if (!record.returned_at) {
        await trx<Book>('books').where({ id: record.book_id }).increment('available_copies', 1);
      }
      await trx<BorrowRecordRow>('borrow_records').where({ id }).delete();
    });

    res.status(204).send();
  }),
);

export default router;
