import { useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import { useFetch } from '../hooks/useFetch';
import { finesApi } from '../services/api';
import type { Fine } from '../types';
import { formatDate } from '../utils';

const tabs: { value: 'true' | 'false' | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'false', label: 'Unpaid' },
  { value: 'true', label: 'Paid' },
];

export default function FineList() {
  const [paid, setPaid] = useState<'true' | 'false' | ''>('');
  const [page, setPage] = useState(1);
  const records = useFetch(() => finesApi.list({ paid, page, limit: 10 }), [paid, page]);

  const [target, setTarget] = useState<Fine | null>(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const confirmPay = async () => {
    if (!target) return;
    setBusy(true);
    setDialogError(null);
    try {
      await finesApi.pay(target.id);
      setTarget(null);
      records.reload();
    } catch (err) {
      setDialogError(err instanceof Error ? err.message : 'Could not mark the fine as paid');
    } finally {
      setBusy(false);
    }
  };

  const filtered = Boolean(paid);

  return (
    <>
      <PageHeader title="Fines" subtitle="Overdue fines created automatically when a late book is returned." />

      <div className="filters">
        <div className="tabs" role="tablist" aria-label="Filter by payment status">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={paid === t.value}
              className={paid === t.value ? 'tab active' : 'tab'}
              onClick={() => {
                setPaid(t.value);
                setPage(1);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {records.loading && <Loading />}
      {records.error && <ErrorMessage message={records.error} onRetry={records.reload} />}

      {!records.loading && records.data && records.data.data.length === 0 && (
        <EmptyState
          title={filtered ? 'No fines match this filter' : 'No fines yet'}
          hint={filtered ? 'Try another status tab.' : 'Fines are created automatically when an overdue book is returned.'}
        />
      )}

      {records.data && records.data.data.length > 0 && (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Member</th>
                  <th>Due date</th>
                  <th>Reason</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.data.data.map((f) => (
                  <tr key={f.id}>
                    <td>{f.book_title}</td>
                    <td>
                      {f.member_name}
                      <div className="muted small">{f.member_student_id}</div>
                    </td>
                    <td>{formatDate(f.due_date)}</td>
                    <td>{f.reason ?? '-'}</td>
                    <td>₱{f.amount.toFixed(2)}</td>
                    <td>
                      <span className={`badge ${f.paid ? 'badge-returned' : 'badge-overdue'}`}>
                        {f.paid ? `Paid ${formatDate(f.paid_at)}` : 'Unpaid'}
                      </span>
                    </td>
                    <td className="actions-col">
                      {!f.paid && (
                        <button
                          type="button"
                          className="btn btn-small btn-primary"
                          onClick={() => {
                            setTarget(f);
                            setDialogError(null);
                          }}
                        >
                          Mark as paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={records.data.meta} onPageChange={setPage} />
        </>
      )}

      {target && (
        <ConfirmDialog
          title="Mark this fine as paid?"
          message={`₱${target.amount.toFixed(2)} for "${target.book_title}" (${target.member_name}) will be marked as paid.`}
          confirmLabel="Mark as paid"
          confirmClass="btn-primary"
          busy={busy}
          error={dialogError}
          onConfirm={confirmPay}
          onCancel={() => {
            setTarget(null);
            setDialogError(null);
          }}
        />
      )}
    </>
  );
}
