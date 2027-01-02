export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  category: string;
  total_copies: number;
  available_copies: number;
  created_at: string;
  updated_at: string;
}

export interface Member {
  id: number;
  name: string;
  email: string;
  student_id: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface MemberWithLoans extends Member {
  active_loans: number;
}

export interface BorrowRecordRow {
  id: number;
  book_id: number;
  member_id: number;
  borrowed_at: string;
  due_date: string;
  returned_at: string | null;
}

export type BorrowStatus = 'borrowed' | 'overdue' | 'returned';

export interface BorrowRecordView extends BorrowRecordRow {
  book_title: string;
  book_isbn: string;
  member_name: string;
  member_student_id: string;
  status: BorrowStatus;
}

export interface FineRow {
  id: number;
  borrow_record_id: number;
  amount: number | string; // MySQL DECIMAL comes back as a string
  reason: string | null;
  paid_at: string | null;
  created_at: string;
}

/** `paid` is derived from `paid_at` — the table has no boolean paid column. */
export interface FineView extends Omit<FineRow, 'amount'> {
  amount: number;
  paid: boolean;
  due_date: string;
  returned_at: string | null;
  book_title: string;
  member_name: string;
  member_student_id: string;
}

export interface FineSummary {
  id: number;
  amount: number;
  paid: boolean;
}

export interface BorrowReturnView extends BorrowRecordView {
  fine: FineSummary | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}
