import { Router } from 'express';
import { db } from '../db';
import { idParam, memberInput, memberQuery } from '../schemas';
import { Member, MemberWithLoans } from '../types';
import { HttpError } from '../utils/httpError';
import { asyncHandler, buildMeta, countRows, likePattern } from '../utils/helpers';

const router = Router();

const activeLoansSql = db.raw(
  '(SELECT COUNT(*) FROM borrow_records br WHERE br.member_id = members.id AND br.returned_at IS NULL) AS active_loans',
);

// GET /api/members?search=&page=1&limit=10
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = memberQuery.parse(req.query);
    const query = db<Member>('members');

    if (q.search) {
      const pattern = likePattern(q.search);
      query.where((b) => b.where('name', 'like', pattern).orWhere('email', 'like', pattern).orWhere('student_id', 'like', pattern));
    }

    const total = await countRows(query);
    const data: MemberWithLoans[] = await query
      .clone()
      .select('members.*', activeLoansSql)
      .orderBy('name')
      .limit(q.limit)
      .offset((q.page - 1) * q.limit);

    res.json({ data, meta: buildMeta(total, q.page, q.limit) });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const member: MemberWithLoans | undefined = await db<Member>('members')
      .select('members.*', activeLoansSql)
      .where({ id })
      .first();
    if (!member) throw new HttpError(404, 'Member not found');
    res.json(member);
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const input = memberInput.parse(req.body);
    const [id] = await db<Member>('members').insert({ ...input, phone: input.phone ?? null });
    const member = await db<Member>('members').where({ id }).first();
    res.status(201).json(member);
  }),
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const input = memberInput.parse(req.body);

    const existing = await db<Member>('members').where({ id }).first();
    if (!existing) throw new HttpError(404, 'Member not found');

    await db<Member>('members')
      .where({ id })
      .update({ ...input, phone: input.phone ?? null });
    const member = await db<Member>('members').where({ id }).first();
    res.json(member);
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const existing = await db<Member>('members').where({ id }).first();
    if (!existing) throw new HttpError(404, 'Member not found');

    const records = await countRows(db('borrow_records').where({ member_id: id }));
    if (records > 0) {
      throw new HttpError(409, 'This member has borrow records and cannot be deleted');
    }

    await db<Member>('members').where({ id }).delete();
    res.status(204).send();
  }),
);

export default router;
