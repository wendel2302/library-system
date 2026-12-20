import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import FormField from '../components/FormField';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import { useFetch } from '../hooks/useFetch';
import { ApiError, booksApi, borrowsApi, membersApi } from '../services/api';
import { addDaysISO, todayISO } from '../utils';

interface FormErrors {
  book_id?: string;
  member_id?: string;
  due_date?: string;
}

export default function BorrowForm() {
  const navigate = useNavigate();
  // Only books with at least one free copy can be borrowed.
  const books = useFetch(() => booksApi.list({ available: 'true', limit: 100 }), []);
  const members = useFetch(() => membersApi.list({ limit: 100 }), []);

  const [bookId, setBookId] = useState('');
  const [memberId, setMemberId] = useState('');
  const [dueDate, setDueDate] = useState(addDaysISO(14));
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (books.loading || members.loading) return <Loading />;
  if (books.error || members.error) {
    return (
      <ErrorMessage
        message={books.error ?? members.error ?? 'Could not load data'}
        onRetry={() => {
          books.reload();
          members.reload();
        }}
      />
    );
  }

  const bookList = books.data?.data ?? [];
  const memberList = members.data?.data ?? [];

  if (bookList.length === 0 || memberList.length === 0) {
    return (
      <>
        <PageHeader title="Borrow a book" />
        <EmptyState
          title={memberList.length === 0 ? 'Add a member first' : 'No books are available right now'}
          hint="A loan needs a member and a book with a free copy."
          action={
            <Link to={memberList.length === 0 ? '/members/new' : '/books'} className="btn btn-primary">
              {memberList.length === 0 ? 'Add member' : 'View books'}
            </Link>
          }
        />
      </>
    );
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found: FormErrors = {};
    if (!bookId) found.book_id = 'Select a book';
    if (!memberId) found.member_id = 'Select a member';
    if (!dueDate) found.due_date = 'Choose a due date';
    else if (dueDate < todayISO()) found.due_date = 'Due date cannot be in the past';
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await borrowsApi.create({ book_id: Number(bookId), member_id: Number(memberId), due_date: dueDate });
      navigate('/borrows');
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors as FormErrors);
        setFormError(err.message);
      } else {
        setFormError('Something went wrong');
      }
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Borrow a book" subtitle="Each member can hold up to 3 books at a time." />
      <form className="card form" onSubmit={onSubmit} noValidate>
        {formError && <ErrorMessage message={formError} />}
        <FormField label="Member" htmlFor="member_id" error={errors.member_id}>
          <select id="member_id" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
            <option value="">Select a member</option>
            {memberList.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.student_id})
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Book" htmlFor="book_id" error={errors.book_id}>
          <select id="book_id" value={bookId} onChange={(e) => setBookId(e.target.value)}>
            <option value="">Select a book</option>
            {bookList.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title} — {b.available_copies} available
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Due date" htmlFor="due_date" error={errors.due_date}>
          <input id="due_date" type="date" min={todayISO()} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </FormField>
        <div className="form-actions">
          <Link to="/borrows" className="btn">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Confirm loan'}
          </button>
        </div>
      </form>
    </>
  );
}
