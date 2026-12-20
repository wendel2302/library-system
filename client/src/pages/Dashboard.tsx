import { Link } from 'react-router-dom';
import BorrowTable from '../components/BorrowTable';
import { useBorrowActions } from '../components/BorrowActions';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import { useFetch } from '../hooks/useFetch';
import { borrowsApi, statsApi } from '../services/api';

export default function Dashboard() {
  const stats = useFetch(() => statsApi.get(), []);
  const recent = useFetch(() => borrowsApi.list({ limit: 5 }), []);

  const refresh = () => {
    stats.reload();
    recent.reload();
  };
  const actions = useBorrowActions({ onChanged: refresh });

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="What is on the shelves and what is out on loan."
        actions={
          <Link to="/borrows/new" className="btn btn-primary">
            Borrow a book
          </Link>
        }
      />

      {stats.loading && <Loading />}
      {stats.error && <ErrorMessage message={stats.error} onRetry={stats.reload} />}
      {stats.data && (
        <div className="stats">
          <div className="stat">
            <span className="stat-value">{stats.data.totalTitles}</span>
            <span className="muted">Book titles</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats.data.availableCopies}</span>
            <span className="muted">Copies on the shelf</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats.data.activeLoans}</span>
            <span className="muted">Active loans</span>
          </div>
          <div className={`stat${stats.data.overdueLoans > 0 ? ' stat-warn' : ''}`}>
            <span className="stat-value">{stats.data.overdueLoans}</span>
            <span className="muted">Overdue</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats.data.totalMembers}</span>
            <span className="muted">Members</span>
          </div>
        </div>
      )}

      <section className="card">
        <div className="card-head">
          <h2>Latest borrowing activity</h2>
          <Link to="/borrows">View all</Link>
        </div>
        {actions.ui}
        {recent.loading && <Loading />}
        {recent.error && <ErrorMessage message={recent.error} onRetry={recent.reload} />}
        {recent.data && recent.data.data.length === 0 && (
          <EmptyState title="No borrowing yet" hint="Records appear here once a member borrows a book." />
        )}
        {recent.data && recent.data.data.length > 0 && (
          <BorrowTable records={recent.data.data} onReturn={actions.markReturned} onEditDueDate={actions.askEditDueDate} onDelete={actions.askDelete} />
        )}
      </section>
    </>
  );
}
