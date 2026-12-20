import { useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import { useDebounce, useFetch } from '../hooks/useFetch';
import { useDeleteDialog } from '../hooks/useDeleteDialog';
import { booksApi } from '../services/api';
import type { Book } from '../types';

export default function BookList() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [availability, setAvailability] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search);

  const books = useFetch(
    () => booksApi.list({ search: debouncedSearch, category, available: availability, page, limit: 8 }),
    [debouncedSearch, category, availability, page],
  );
  const categories = useFetch(() => booksApi.categories(), []);

  const { ask, dialog } = useDeleteDialog<Book>({
    title: 'Delete this book?',
    describe: (b) => `"${b.title}" will be removed from the catalogue. This cannot be undone.`,
    remove: (b) => booksApi.remove(b.id),
    onDeleted: () => {
      books.reload();
      categories.reload();
    },
  });

  const filtered = Boolean(debouncedSearch || category || availability);

  return (
    <>
      <PageHeader
        title="Books"
        subtitle="The library catalogue."
        actions={
          <Link to="/books/new" className="btn btn-primary">
            Add book
          </Link>
        }
      />

      <div className="filters">
        <input
          type="search"
          placeholder="Search title, author or ISBN"
          aria-label="Search books"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All categories</option>
          {categories.data?.data.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by availability"
          value={availability}
          onChange={(e) => {
            setAvailability(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Any availability</option>
          <option value="true">Available</option>
          <option value="false">All copies borrowed</option>
        </select>
      </div>

      {books.loading && <Loading />}
      {books.error && <ErrorMessage message={books.error} onRetry={books.reload} />}

      {!books.loading && books.data && books.data.data.length === 0 && (
        <EmptyState
          title={filtered ? 'No books match your filters' : 'The catalogue is empty'}
          hint={filtered ? 'Try a different search or clear the filters.' : 'Add the first book to get started.'}
          action={
            !filtered && (
              <Link to="/books/new" className="btn btn-primary">
                Add book
              </Link>
            )
          }
        />
      )}

      {books.data && books.data.data.length > 0 && (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>ISBN</th>
                  <th>Category</th>
                  <th>Available</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.data.data.map((b) => (
                  <tr key={b.id}>
                    <td>{b.title}</td>
                    <td>{b.author}</td>
                    <td>{b.isbn}</td>
                    <td>{b.category}</td>
                    <td>
                      <span className={b.available_copies === 0 ? 'text-warn' : ''}>
                        {b.available_copies} of {b.total_copies}
                      </span>
                    </td>
                    <td className="actions-col">
                      <Link to={`/books/${b.id}/edit`} className="btn btn-small">
                        Edit
                      </Link>
                      <button type="button" className="btn btn-small btn-danger-outline" onClick={() => ask(b)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={books.data.meta} onPageChange={setPage} />
        </>
      )}
      {dialog}
    </>
  );
}
