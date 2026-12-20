import { NextFunction, Request, RequestHandler, Response } from 'express';
import { Knex } from 'knex';
import { PaginationMeta } from '../types';

type AsyncHandler = (req: Request, res: Response) => Promise<void>;

/** Express 4 does not catch rejected promises, so we forward them to the error middleware. */
export const asyncHandler =
  (fn: AsyncHandler): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

export function buildMeta(total: number, page: number, limit: number): PaginationMeta {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

/** Escape % and _ so user input is matched literally inside a LIKE pattern. */
export function likePattern(term: string): string {
  return `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

export async function countRows(query: Knex.QueryBuilder): Promise<number> {
  const rows = await query.clone().clearSelect().clearOrder().count<{ count: number | string }[]>({ count: '*' });
  return Number(rows[0]?.count ?? 0);
}
