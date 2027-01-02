export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  category: string;
  total_copies: number;
  available_copies: number;
}

export interface BookInput {
  title: string;
  author: string;
  isbn: string;
  category: string;
  total_copies: number;
}

export interface Member {
  id: number;
  name: string;
  email: string;
  student_id: string;
  phone: string | null;
  active_loans?: number;
}

export interface MemberInput {
  name: string;
  email: string;
  student_id: string;
  phone: string;
}

export type BorrowStatus = 'borrowed' | 'overdue' | 'returned';

export interface BorrowRecord {
  id: number;
  book_id: number;
  member_id: number;
  borrowed_at: string;
  due_date: string;
  returned_at: string | null;
  book_title: string;
  book_isbn: string;
  member_name: string;
  member_student_id: string;
  status: BorrowStatus;
}

export interface BorrowInput {
  book_id: number;
  member_id: number;
  due_date: string;
}

export interface Fine {
  id: number;
  borrow_record_id: number;
  amount: number;
  reason: string | null;
  paid_at: string | null;
  paid: boolean;
  created_at: string;
  due_date: string;
  returned_at: string | null;
  book_title: string;
  member_name: string;
  member_student_id: string;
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

export interface Stats {
  totalTitles: number;
  availableCopies: number;
  totalMembers: number;
  activeLoans: number;
  overdueLoans: number;
}
