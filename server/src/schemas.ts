import { z } from 'zod';

const dateString = z
  .string({ required_error: 'Date is required' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use the format YYYY-MM-DD')
  .refine((d) => !Number.isNaN(Date.parse(d)), 'Date is not valid');

const todayString = (): string => new Date().toISOString().slice(0, 10);

const futureOrToday = dateString.refine((d) => d >= todayString(), 'Due date cannot be in the past');

export const idParam = z.object({
  id: z.coerce.number({ invalid_type_error: 'Id must be a number' }).int().positive(),
});

const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
};

// ---------- Books ----------
export const bookInput = z.object({
  title: z.string({ required_error: 'Title is required' }).trim().min(1, 'Title is required').max(255),
  author: z.string({ required_error: 'Author is required' }).trim().min(1, 'Author is required').max(255),
  isbn: z
    .string({ required_error: 'ISBN is required' })
    .trim()
    .regex(/^[0-9-]{10,17}$/, 'ISBN must be 10-17 characters (digits and hyphens only)'),
  category: z.string({ required_error: 'Category is required' }).trim().min(1, 'Category is required').max(100),
  total_copies: z.coerce
    .number({ invalid_type_error: 'Total copies must be a number' })
    .int('Total copies must be a whole number')
    .min(1, 'There must be at least 1 copy')
    .max(1000),
});

export const bookQuery = z.object({
  ...pagination,
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  available: z.enum(['true', 'false']).optional(),
});

// ---------- Members ----------
export const memberInput = z.object({
  name: z.string({ required_error: 'Name is required' }).trim().min(2, 'Name must be at least 2 characters').max(150),
  email: z.string({ required_error: 'Email is required' }).trim().email('Enter a valid email address').max(150),
  student_id: z
    .string({ required_error: 'Student ID is required' })
    .trim()
    .regex(/^[A-Za-z0-9-]{4,20}$/, 'Student ID must be 4-20 letters, digits or hyphens'),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{7,20}$/, 'Phone number must be 7-20 digits')
    .optional()
    .or(z.literal('').transform(() => undefined)),
});

export const memberQuery = z.object({
  ...pagination,
  search: z.string().trim().optional(),
});

// ---------- Borrow records ----------
export const borrowInput = z.object({
  book_id: z.coerce.number({ invalid_type_error: 'Select a book' }).int().positive('Select a book'),
  member_id: z.coerce.number({ invalid_type_error: 'Select a member' }).int().positive('Select a member'),
  due_date: futureOrToday,
});

export const borrowUpdateInput = z.object({
  due_date: futureOrToday,
});

export const borrowQuery = z.object({
  ...pagination,
  status: z.enum(['borrowed', 'overdue', 'returned']).optional(),
  memberId: z.coerce.number().int().positive().optional(),
  bookId: z.coerce.number().int().positive().optional(),
  search: z.string().trim().optional(),
});

// ---------- Fines ----------
export const fineQuery = z.object({
  ...pagination,
  paid: z.enum(['true', 'false']).optional(),
});

export type BookInput = z.infer<typeof bookInput>;
export type MemberInput = z.infer<typeof memberInput>;
export type BorrowInput = z.infer<typeof borrowInput>;
