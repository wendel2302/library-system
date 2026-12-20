import { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../utils/httpError';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

interface MysqlError {
  code: string;
  sqlMessage?: string;
}

function isMysqlError(err: unknown): err is MysqlError {
  return typeof err === 'object' && err !== null && 'code' in err && typeof (err as MysqlError).code === 'string';
}

const DUPLICATE_FIELDS: Record<string, string> = {
  isbn: 'A book with this ISBN already exists',
  email: 'A member with this email already exists',
  student_id: 'A member with this student ID already exists',
};

/** Centralized error handling: every error in the app ends up here. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      message: 'Validation failed',
      errors: err.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ message: 'Request body is not valid JSON' });
    return;
  }

  if (isMysqlError(err) && err.code === 'ER_DUP_ENTRY') {
    const field = Object.keys(DUPLICATE_FIELDS).find((f) => err.sqlMessage?.includes(f));
    const message = field ? (DUPLICATE_FIELDS[field] as string) : 'Duplicate value';
    res.status(409).json({ message, errors: field ? [{ field, message }] : [] });
    return;
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
};
