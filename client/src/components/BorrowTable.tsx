import { Link } from 'react-router-dom';
import type { BorrowRecord } from '../types';
import { formatDate } from '../utils';
import StatusBadge from './StatusBadge';

interface BorrowTableProps {
  records: BorrowRecord[];
  showMember?: boolean;
  onReturn: (record: BorrowRecord) => void;
  onEditDueDate: (record: BorrowRecord) => void;
  onDelete: (record: BorrowRecord) => void;
}

export default function BorrowTable({ records, showMember = true, onReturn, onEditDueDate, onDelete }: BorrowTableProps) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Book</th>
            {showMember && <th>Member</th>}
            <th>Borrowed</th>
            <th>Due</th>
            <th>Returned</th>
            <th>Status</th>
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.id}>
              <td>{r.book_title}</td>
              {showMember && (
                <td>
                  <Link to={`/members/${r.member_id}`}>{r.member_name}</Link>
                  <div className="muted small">{r.member_student_id}</div>
                </td>
              )}
              <td>{formatDate(r.borrowed_at)}</td>
              <td>{formatDate(r.due_date)}</td>
              <td>{formatDate(r.returned_at)}</td>
              <td>
                <StatusBadge status={r.status} />
              </td>
              <td className="actions-col">
                {r.status !== 'returned' && (
                  <>
                    <button type="button" className="btn btn-small" onClick={() => onEditDueDate(r)}>
                      Edit due date
                    </button>
                    <button type="button" className="btn btn-small btn-primary" onClick={() => onReturn(r)}>
                      Mark returned
                    </button>
                  </>
                )}
                <button type="button" className="btn btn-small btn-danger-outline" onClick={() => onDelete(r)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
