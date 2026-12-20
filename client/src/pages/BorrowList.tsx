import { useState } from 'react';
import { Link } from 'react-router-dom';
import BorrowTable from '../components/BorrowTable';
import { useBorrowActions } from '../components/BorrowActions';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import { useDebounce, useFetch } from '../hooks/useFetch';
import { borrowsApi } from '../services/api';
import type { BorrowStatus } from '../types';

const tabs: { value: BorrowStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'borrowed', label: 'Borrowed' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'returned', label: 'Returned' },
];

export default function BorrowList() {
  const [status, setStatus] = useState<BorrowStatus | ''>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search);

  const records = useFetch(
    () => borrowsApi.list({ status, search: debouncedSearch, page, limit: 10 }),
    [status, debouncedSearch, page],
  );
  const actions = useBorrowActions({ onChanged: records.reload });
  const filtered = Boolean(status || debouncedSearch);

  return (
    <>
      <PageHeader
        title="Borrowing"
        subtitle="Every loan, past and present."
        actions={
          <Link to="/borrows/new" className="btn btn-primary">
            Borrow a book
          </Link>
        }
      />

      <div className="filters">
        <div className="tabs" role="tablist" aria-label="Filter by status">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={status === t.value}
              className={status === t.value ? 'tab active' : 'tab'}
              onClick={() => {
                setStatus(t.value);
                setPage(1);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search book, member or student ID"
          aria-label="Search borrow records"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {actions.ui}
      {records.loading && <Loading />}
      {records.error && <ErrorMessage message={records.error} onRetry={records.reload} />}

      {!records.loading && records.data && records.data.data.length === 0 && (
        <EmptyState
          title={filtered ? 'No records match your filters' : 'No borrow records yet'}
          hint={filtered ? 'Try another status or search term.' : 'Lend a book to a member to create the first record.'}
        />
      )}

      {records.data && records.data.data.length > 0 && (
        <>
          <BorrowTable records={records.data.data} onReturn={actions.markReturned} onEditDueDate={actions.askEditDueDate} onDelete={actions.askDelete} />
          <Pagination meta={records.data.meta} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
