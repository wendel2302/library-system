import type { BorrowStatus } from '../types';

const labels: Record<BorrowStatus, string> = {
  borrowed: 'Borrowed',
  overdue: 'Overdue',
  returned: 'Returned',
};

export default function StatusBadge({ status }: { status: BorrowStatus }) {
  return <span className={`badge badge-${status}`}>{labels[status]}</span>;
}
