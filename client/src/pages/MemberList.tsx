import { useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import { useDeleteDialog } from '../hooks/useDeleteDialog';
import { useDebounce, useFetch } from '../hooks/useFetch';
import { membersApi } from '../services/api';
import type { Member } from '../types';

export default function MemberList() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search);

  const members = useFetch(() => membersApi.list({ search: debouncedSearch, page, limit: 8 }), [debouncedSearch, page]);

  const { ask, dialog } = useDeleteDialog<Member>({
    title: 'Delete this member?',
    describe: (m) => `${m.name} will be removed from the library. Members with borrow records cannot be deleted.`,
    remove: (m) => membersApi.remove(m.id),
    onDeleted: members.reload,
  });

  return (
    <>
      <PageHeader
        title="Members"
        subtitle="Students who can borrow books."
        actions={
          <Link to="/members/new" className="btn btn-primary">
            Add member
          </Link>
        }
      />

      <div className="filters">
        <input
          type="search"
          placeholder="Search name, email or student ID"
          aria-label="Search members"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {members.loading && <Loading />}
      {members.error && <ErrorMessage message={members.error} onRetry={members.reload} />}

      {!members.loading && members.data && members.data.data.length === 0 && (
        <EmptyState
          title={debouncedSearch ? 'No members match your search' : 'No members yet'}
          hint={debouncedSearch ? 'Check the spelling or try a student ID.' : 'Register a member before lending a book.'}
          action={
            !debouncedSearch && (
              <Link to="/members/new" className="btn btn-primary">
                Add member
              </Link>
            )
          }
        />
      )}

      {members.data && members.data.data.length > 0 && (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Student ID</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Active loans</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.data.data.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <Link to={`/members/${m.id}`}>{m.name}</Link>
                    </td>
                    <td>{m.student_id}</td>
                    <td>{m.email}</td>
                    <td>{m.phone ?? '-'}</td>
                    <td>{m.active_loans ?? 0}</td>
                    <td className="actions-col">
                      <Link to={`/members/${m.id}/edit`} className="btn btn-small">
                        Edit
                      </Link>
                      <button type="button" className="btn btn-small btn-danger-outline" onClick={() => ask(m)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={members.data.meta} onPageChange={setPage} />
        </>
      )}
      {dialog}
    </>
  );
}
