import type {
  Book,
  BookInput,
  BorrowInput,
  BorrowRecord,
  BorrowStatus,
  Fine,
  Member,
  MemberInput,
  Paginated,
  Stats,
} from '../types';

// The single place that knows where the API lives (set VITE_API_URL in client/.env).
const BASE_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

interface ErrorBody {
  message?: string;
  errors?: { field: string; message: string }[];
}

/** Error thrown for every failed request (4xx, 5xx, or no network). */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check that the API is running and try again.');
  }

  if (response.status === 204) return undefined as T;

  const body = (await response.json().catch(() => null)) as ErrorBody | T | null;

  if (!response.ok) {
    const errorBody = (body ?? {}) as ErrorBody;
    const fieldErrors: Record<string, string> = {};
    errorBody.errors?.forEach((e) => {
      if (e.field && !fieldErrors[e.field]) fieldErrors[e.field] = e.message;
    });
    throw new ApiError(response.status, errorBody.message ?? `Request failed (${response.status})`, fieldErrors);
  }

  return body as T;
}

type Params = Record<string, string | number | undefined>;

function qs(params: Params): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') search.set(key, String(value));
  });
  const text = search.toString();
  return text ? `?${text}` : '';
}

const json = (body: unknown): RequestInit => ({ body: JSON.stringify(body) });

export const booksApi = {
  list: (params: Params) => request<Paginated<Book>>(`/books${qs(params)}`),
  get: (id: number) => request<Book>(`/books/${id}`),
  categories: () => request<{ data: string[] }>('/books/categories'),
  create: (input: BookInput) => request<Book>('/books', { method: 'POST', ...json(input) }),
  update: (id: number, input: BookInput) => request<Book>(`/books/${id}`, { method: 'PUT', ...json(input) }),
  remove: (id: number) => request<void>(`/books/${id}`, { method: 'DELETE' }),
};

export const membersApi = {
  list: (params: Params) => request<Paginated<Member>>(`/members${qs(params)}`),
  get: (id: number) => request<Member>(`/members/${id}`),
  create: (input: MemberInput) => request<Member>('/members', { method: 'POST', ...json(input) }),
  update: (id: number, input: MemberInput) => request<Member>(`/members/${id}`, { method: 'PUT', ...json(input) }),
  remove: (id: number) => request<void>(`/members/${id}`, { method: 'DELETE' }),
};

export const borrowsApi = {
  list: (params: Params & { status?: BorrowStatus | '' }) => request<Paginated<BorrowRecord>>(`/borrows${qs(params)}`),
  create: (input: BorrowInput) => request<BorrowRecord>('/borrows', { method: 'POST', ...json(input) }),
  updateDueDate: (id: number, due_date: string) =>
    request<BorrowRecord>(`/borrows/${id}`, { method: 'PUT', ...json({ due_date }) }),
  markReturned: (id: number) => request<BorrowRecord>(`/borrows/${id}/return`, { method: 'PATCH' }),
  remove: (id: number) => request<void>(`/borrows/${id}`, { method: 'DELETE' }),
};

export const finesApi = {
  list: (params: Params & { paid?: 'true' | 'false' | '' }) => request<Paginated<Fine>>(`/fines${qs(params)}`),
  pay: (id: number) => request<Fine>(`/fines/${id}/pay`, { method: 'PATCH' }),
};

export const statsApi = {
  get: () => request<Stats>('/stats'),
};
