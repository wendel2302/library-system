import { FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import FormField from '../components/FormField';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import { useFetch } from '../hooks/useFetch';
import { ApiError, booksApi } from '../services/api';
import type { Book } from '../types';

interface BookFormValues {
  title: string;
  author: string;
  isbn: string;
  category: string;
  total_copies: string;
}

type FormErrors = Partial<Record<keyof BookFormValues, string>>;

const emptyValues: BookFormValues = { title: '', author: '', isbn: '', category: '', total_copies: '1' };

function validate(v: BookFormValues): FormErrors {
  const errors: FormErrors = {};
  if (!v.title.trim()) errors.title = 'Title is required';
  if (!v.author.trim()) errors.author = 'Author is required';
  if (!/^[0-9-]{10,17}$/.test(v.isbn.trim())) errors.isbn = 'ISBN must be 10-17 characters (digits and hyphens only)';
  if (!v.category.trim()) errors.category = 'Category is required';
  const copies = Number(v.total_copies);
  if (!Number.isInteger(copies) || copies < 1) errors.total_copies = 'Enter a whole number of at least 1';
  return errors;
}

export default function BookForm() {
  const { id } = useParams();
  const bookId = id ? Number(id) : null;
  const loaded = useFetch<Book | null>(() => (bookId ? booksApi.get(bookId) : Promise.resolve(null)), [bookId]);

  if (bookId && loaded.loading) return <Loading />;
  if (bookId && loaded.error) return <ErrorMessage message={loaded.error} onRetry={loaded.reload} />;

  const initial: BookFormValues = loaded.data
    ? {
        title: loaded.data.title,
        author: loaded.data.author,
        isbn: loaded.data.isbn,
        category: loaded.data.category,
        total_copies: String(loaded.data.total_copies),
      }
    : emptyValues;

  return <BookFormFields bookId={bookId} initial={initial} />;
}

interface BookFormFieldsProps {
  bookId: number | null;
  initial: BookFormValues;
}

function BookFormFields({ bookId, initial }: BookFormFieldsProps) {
  const navigate = useNavigate();
  const [values, setValues] = useState<BookFormValues>(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (field: keyof BookFormValues) => (e: { target: { value: string } }) =>
    setValues((prev) => ({ ...prev, [field]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    const payload = { ...values, total_copies: Number(values.total_copies) };
    try {
      if (bookId) await booksApi.update(bookId, payload);
      else await booksApi.create(payload);
      navigate('/books');
    } catch (err) {
      if (err instanceof ApiError) {
        // Show the server's validation messages next to the matching fields.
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
      <PageHeader title={bookId ? 'Edit book' : 'Add book'} />
      <form className="card form" onSubmit={onSubmit} noValidate>
        {formError && <ErrorMessage message={formError} />}
        <FormField label="Title" htmlFor="title" error={errors.title}>
          <input id="title" value={values.title} onChange={set('title')} />
        </FormField>
        <FormField label="Author" htmlFor="author" error={errors.author}>
          <input id="author" value={values.author} onChange={set('author')} />
        </FormField>
        <div className="form-row">
          <FormField label="ISBN" htmlFor="isbn" error={errors.isbn} hint="Digits and hyphens, e.g. 978-0132350884">
            <input id="isbn" value={values.isbn} onChange={set('isbn')} />
          </FormField>
          <FormField label="Category" htmlFor="category" error={errors.category}>
            <input id="category" value={values.category} onChange={set('category')} />
          </FormField>
          <FormField label="Total copies" htmlFor="total_copies" error={errors.total_copies}>
            <input id="total_copies" type="number" min={1} value={values.total_copies} onChange={set('total_copies')} />
          </FormField>
        </div>
        <div className="form-actions">
          <Link to="/books" className="btn">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : bookId ? 'Save changes' : 'Add book'}
          </button>
        </div>
      </form>
    </>
  );
}
