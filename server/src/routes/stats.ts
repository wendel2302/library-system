import { Router } from 'express';
import { db } from '../db';
import { asyncHandler } from '../utils/helpers';

const router = Router();

// GET /api/stats -> numbers for the dashboard
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [books] = await db('books').count<{ titles: number | string }[]>({ titles: '*' });
    const [copies] = await db('books').sum<{ available: number | string | null }[]>({ available: 'available_copies' });
    const [members] = await db('members').count<{ total: number | string }[]>({ total: '*' });
    const [active] = await db('borrow_records').whereNull('returned_at').count<{ total: number | string }[]>({ total: '*' });
    const [overdue] = await db('borrow_records')
      .whereNull('returned_at')
      .whereRaw('due_date < CURDATE()')
      .count<{ total: number | string }[]>({ total: '*' });

    res.json({
      totalTitles: Number(books?.titles ?? 0),
      availableCopies: Number(copies?.available ?? 0),
      totalMembers: Number(members?.total ?? 0),
      activeLoans: Number(active?.total ?? 0),
      overdueLoans: Number(overdue?.total ?? 0),
    });
  }),
);

export default router;
