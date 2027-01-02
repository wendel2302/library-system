import { Knex } from 'knex';
import { config } from '../config';
import { BorrowRecordRow, FineRow } from '../types';
import { countRows } from './helpers';

/** YYYY-MM-DD using the same UTC day convention as the Zod date checks. */
function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Creates at most ONE fine for a late return, inside the return transaction.
 * Returns the new fine id, or null if the loan was on time or already has a fine.
 */
export async function createOverdueFineIfNeeded(
  trx: Knex.Transaction,
  record: BorrowRecordRow,
): Promise<number | null> {
  const today = todayISO();
  const due = record.due_date.slice(0, 10);
  if (record.returned_at || due >= today) return null;

  // Idempotent: never double-charge the same borrow record.
  const existing = await countRows(trx('fines').where({ borrow_record_id: record.id }));
  if (existing > 0) return null;

  const diffDays = Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${due}T00:00:00Z`)) / 86_400_000);
  const overdueDays = Math.max(1, diffDays);
  const amount = Math.round(overdueDays * config.fineRatePerDay * 100) / 100;

  const [id] = await trx<FineRow>('fines').insert({
    borrow_record_id: record.id,
    amount,
    reason: `Overdue by ${overdueDays} day${overdueDays === 1 ? '' : 's'} at ${config.fineRatePerDay} per day`,
  });
  return id ?? null;
}
