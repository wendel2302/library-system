import { Router } from 'express';
import { Knex } from 'knex';
import { db } from '../db';
import { fineQuery, idParam } from '../schemas';
import { FineRow, FineView } from '../types';
import { HttpError } from '../utils/httpError';
import { asyncHandler, buildMeta, countRows } from '../utils/helpers';

const router = Router();

type FineJoinedRow = FineRow & {
  due_date: string;
  returned_at: string | null;
  book_title: string;
  member_name: string;
  member_student_id: string;
};

const viewColumns = [
  'f.id',
  'f.borrow_record_id',
  'f.amount',
  'f.reason',
  'f.paid_at',
  'f.created_at',
  'br.due_date',
  'br.returned_at',
  'b.title as book_title',
  'm.name as member_name',
  'm.student_id as member_student_id',
];

function toView(row: FineJoinedRow): FineView {
  return { ...row, amount: Number(row.amount), paid: row.paid_at !== null };
}

function viewQuery(): Knex.QueryBuilder {
  return db('fines as f')
    .join('borrow_records as br', 'br.id', 'f.borrow_record_id')
    .join('books as b', 'b.id', 'br.book_id')
    .join('members as m', 'm.id', 'br.member_id');
}

async function findView(id: number): Promise<FineView | undefined> {
  const row = await viewQuery().select(...viewColumns).where('f.id', id).first<FineJoinedRow>();
  return row ? toView(row) : undefined;
}

// GET /api/fines?paid=true|false&page=1&limit=10
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = fineQuery.parse(req.query);
    const query = viewQuery();
    if (q.paid === 'true') query.whereNotNull('f.paid_at');
    if (q.paid === 'false') query.whereNull('f.paid_at');

    const total = await countRows(query);
    const rows: FineJoinedRow[] = await query
      .clone()
      .select(...viewColumns)
      .orderBy('f.id', 'desc')
      .limit(q.limit)
      .offset((q.page - 1) * q.limit);

    res.json({ data: rows.map(toView), meta: buildMeta(total, q.page, q.limit) });
  }),
);

// PATCH /api/fines/:id/pay
router.patch(
  '/:id/pay',
  asyncHandler(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const fine = await db<FineRow>('fines').where({ id }).first();
    if (!fine) throw new HttpError(404, 'Fine not found');
    if (fine.paid_at) throw new HttpError(409, 'This fine is already paid');

    await db<FineRow>('fines').where({ id }).update({ paid_at: db.fn.now() as unknown as string });
    const view = await findView(id);
    if (!view) throw new HttpError(404, 'Fine not found');
    res.json(view);
  }),
);

export default router;
