import { Link, useParams } from 'react-router-dom';
import BorrowTable from '../components/BorrowTable';
import { useBorrowActions } from '../components/BorrowActions';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import { useFetch } from '../hooks/useFetch';
import { borrowsApi, membersApi } from '../services/api';

export default function MemberDetails() {
  const memberId = Number(useParams().id);
  const member = useFetch(() => membersApi.get(memberId), [memberId]);
  const history = useFetch(() => borrowsApi.list({ memberId, limit: 50 }), [memberId]);

  const actions = useBorrowActions({
    onChanged: () => {
      member.reload();
      history.reload();
    },
  });

  if (member.loading) return <Loading />;
  if (member.error || !member.data) return <ErrorMessage message={member.error ?? 'Member not found'} onRetry={member.reload} />;
  const m = member.data;

  return (
    <>
      <PageHeader
        title={m.name}
        subtitle={`Student ID ${m.student_id}`}
        actions={
          <>
            <Link to={`/members/${m.id}/edit`} className="btn">
              Edit member
            </Link>
            <Link to="/borrows/new" className="btn btn-primary">
              Borrow a book
            </Link>
          </>
        }
      />

      <section className="card">
        <dl className="details">
          <div>
            <dt>Email</dt>
            <dd>{m.email}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{m.phone ?? '-'}</dd>
          </div>
          <div>
            <dt>Active loans</dt>
            <dd>{m.active_loans ?? 0}</dd>
          </div>
        </dl>
      </section>

      <section className="card">
        <h2>Borrowing history</h2>
        {actions.ui}
        {history.loading && <Loading />}
        {history.error && <ErrorMessage message={history.error} onRetry={history.reload} />}
        {history.data && history.data.data.length === 0 && (
          <EmptyState title="No borrowing history" hint={`${m.name} has not borrowed any books yet.`} />
        )}
        {history.data && history.data.data.length > 0 && (
          <BorrowTable records={history.data.data} showMember={false} onReturn={actions.markReturned} onEditDueDate={actions.askEditDueDate} onDelete={actions.askDelete} />
        )}
      </section>
    </>
  );
}
