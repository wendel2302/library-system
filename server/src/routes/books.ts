import { Router } from 'express';
import { db } from '../db';
import { bookInput, bookQuery, idParam } from '../schemas';
import { Book } from '../types';
import { HttpError } from '../utils/httpError';
import { asyncHandler, buildMeta, countRows, likePattern } from '../utils/helpers';

const router = Router();

// GET /api/books?search=&category=&available=true|false&page=1&limit=10
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = bookQuery.parse(req.query);
    const query = db<Book>('books');

    if (q.search) {
      const pattern = likePattern(q.search);
      query.where((b) => b.where('title', 'like', pattern).orWhere('author', 'like', pattern).orWhere('isbn', 'like', pattern));
    }
    if (q.category) query.where('category', q.category);
    if (q.available === 'true') query.where('available_copies', '>', 0);
    if (q.available === 'false') query.where('available_copies', 0);

    const total = await countRows(query);
    const data = await query
      .clone()
      .select('*')
      .orderBy('title')
      .limit(q.limit)
      .offset((q.page - 1) * q.limit);

    res.json({ data, meta: buildMeta(total, q.page, q.limit) });
  }),
);

// GET /api/books/categories  -> list of distinct categories (for the filter dropdown)
router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const rows = await db<Book>('books').distinct('category').orderBy('category');
    res.json({ data: rows.map((r) => r.category) });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const book = await db<Book>('books').where({ id }).first();
    if (!book) throw new HttpError(404, 'Book not found');
    res.json(book);
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const input = bookInput.parse(req.body);
    const [id] = await db<Book>('books').insert({
      ...input,
      available_copies: input.total_copies,
    });
    const book = await db<Book>('books').where({ id }).first();
    res.status(201).json(book);
  }),
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const input = bookInput.parse(req.body);

    const existing = await db<Book>('books').where({ id }).first();
    if (!existing) throw new HttpError(404, 'Book not found');

    // Copies currently out on loan = total - available. New total must still cover them.
    const onLoan = existing.total_copies - existing.available_copies;
    if (input.total_copies < onLoan) {
      throw new HttpError(400, `Total copies cannot be less than the ${onLoan} copies currently borrowed`);
    }

    await db<Book>('books')
      .where({ id })
      .update({ ...input, available_copies: input.total_copies - onLoan });

    const book = await db<Book>('books').where({ id }).first();
    res.json(book);
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const existing = await db<Book>('books').where({ id }).first();
    if (!existing) throw new HttpError(404, 'Book not found');

    const records = await countRows(db('borrow_records').where({ book_id: id }));
    if (records > 0) {
      throw new HttpError(409, 'This book has borrow records and cannot be deleted');
    }

    await db<Book>('books').where({ id }).delete();
    res.status(204).send();
  }),
);

export default router;
