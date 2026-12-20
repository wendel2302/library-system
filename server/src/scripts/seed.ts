import { db } from '../db';
import { Book, BorrowRecordRow, Member } from '../types';

const daysFromNow = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const books: Pick<Book, 'title' | 'author' | 'isbn' | 'category' | 'total_copies'>[] = [
  { title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', category: 'Programming', total_copies: 3 },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', isbn: '978-0135957059', category: 'Programming', total_copies: 2 },
  { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', isbn: '978-0262046305', category: 'Computer Science', total_copies: 2 },
  { title: 'Database System Concepts', author: 'Abraham Silberschatz', isbn: '978-0078022159', category: 'Computer Science', total_copies: 2 },
  { title: 'Noli Me Tangere', author: 'Jose Rizal', isbn: '978-9712712753', category: 'Literature', total_copies: 5 },
  { title: 'El Filibusterismo', author: 'Jose Rizal', isbn: '978-9712712760', category: 'Literature', total_copies: 4 },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '978-0553380163', category: 'Science', total_copies: 2 },
  { title: 'Principles of Accounting', author: 'Belverd E. Needles', isbn: '978-1337272094', category: 'Business', total_copies: 3 },
];

const members: Pick<Member, 'name' | 'email' | 'student_id' | 'phone'>[] = [
  { name: 'Maria Santos', email: 'maria.santos@example.com', student_id: '2023-0001', phone: '09171234567' },
  { name: 'Juan Dela Cruz', email: 'juan.delacruz@example.com', student_id: '2023-0002', phone: '09281234567' },
  { name: 'Ana Reyes', email: 'ana.reyes@example.com', student_id: '2024-0015', phone: null },
  { name: 'Carlo Mendoza', email: 'carlo.mendoza@example.com', student_id: '2024-0023', phone: '09391234567' },
];

async function seed(): Promise<void> {
  // Empty the tables (and reset ids) so the seed can be re-run at any time.
  await db.raw('SET FOREIGN_KEY_CHECKS = 0');
  await db('borrow_records').truncate();
  await db('books').truncate();
  await db('members').truncate();
  await db.raw('SET FOREIGN_KEY_CHECKS = 1');

  await db<Book>('books').insert(books.map((b) => ({ ...b, available_copies: b.total_copies })));
  await db<Member>('members').insert(members);

  const bookRows = await db<Book>('books').select('id', 'isbn');
  const memberRows = await db<Member>('members').select('id', 'student_id');
  const bookId = (isbn: string): number => bookRows.find((b) => b.isbn === isbn)?.id ?? 0;
  const memberId = (sid: string): number => memberRows.find((m) => m.student_id === sid)?.id ?? 0;

  const loans: Pick<BorrowRecordRow, 'book_id' | 'member_id' | 'due_date' | 'returned_at'>[] = [
    { book_id: bookId('978-0132350884'), member_id: memberId('2023-0001'), due_date: daysFromNow(7), returned_at: null },
    { book_id: bookId('978-0262046305'), member_id: memberId('2023-0001'), due_date: daysFromNow(-3), returned_at: null }, // overdue
    { book_id: bookId('978-9712712753'), member_id: memberId('2023-0002'), due_date: daysFromNow(10), returned_at: null },
    { book_id: bookId('978-0553380163'), member_id: memberId('2024-0015'), due_date: daysFromNow(-20), returned_at: `${daysFromNow(-22)} 10:00:00` },
  ];
  await db<BorrowRecordRow>('borrow_records').insert(loans);

  // Keep available_copies in sync with the active (unreturned) loans.
  for (const loan of loans.filter((l) => l.returned_at === null)) {
    await db<Book>('books').where({ id: loan.book_id }).decrement('available_copies', 1);
  }

  console.log(`Seeded ${books.length} books, ${members.length} members, ${loans.length} borrow records`);
  await db.destroy();
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
