import { useState } from 'react';
import { borrowsApi } from '../services/api';
import type { BorrowRecord } from '../types';
import { todayISO } from '../utils';
import ConfirmDialog from './ConfirmDialog';
import ErrorMessage from './ErrorMessage';

interface Options {
  onChanged: () => void;
}

/** Shared logic for "mark returned", "edit due date", and "delete record" so list pages stay small. */
export function useBorrowActions({ onChanged }: Options) {
  const [target, setTarget] = useState<BorrowRecord | null>(null);
  const [editTarget, setEditTarget] = useState<BorrowRecord | null>(null);
  const [dueDate, setDueDate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const markReturned = async (record: BorrowRecord) => {
    setActionError(null);
    try {
      await borrowsApi.markReturned(record.id);
      onChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not mark as returned');
    }
  };

  const askEditDueDate = (record: BorrowRecord) => {
    setEditTarget(record);
    setDueDate(record.due_date.slice(0, 10));
    setError(null);
  };

  const confirmEditDueDate = async () => {
    if (!editTarget) return;
    if (!dueDate) {
      setError('Choose a due date');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await borrowsApi.updateDueDate(editTarget.id, dueDate);
      setEditTarget(null);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the due date');
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!target) return;
    setBusy(true);
    setError(null);
    try {
      await borrowsApi.remove(target.id);
      setTarget(null);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the record');
    } finally {
      setBusy(false);
    }
  };

  const ui = (
    <>
      {actionError && <ErrorMessage message={actionError} />}
      {editTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Change due date">
          <div className="modal card">
            <h2>Change due date</h2>
            <p className="muted">
              Update the due date for <strong>{editTarget.book_title}</strong> ({editTarget.member_name}).
            </p>
            <label className="field">
              <span>New due date</span>
              <input type="date" min={todayISO()} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </label>
            {error && <p className="field-error" role="alert">{error}</p>}
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => { setEditTarget(null); setError(null); }} disabled={busy}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={confirmEditDueDate} disabled={busy}>
                {busy ? 'Saving…' : 'Save due date'}
              </button>
            </div>
          </div>
        </div>
      )}
      {target && (
        <ConfirmDialog
          title="Delete this borrow record?"
          message={`The record for "${target.book_title}" will be removed permanently.${
            target.status !== 'returned' ? ' The copy will be put back on the shelf.' : ''
          }`}
          confirmLabel="Delete record"
          busy={busy}
          error={error}
          onConfirm={confirmDelete}
          onCancel={() => {
            setTarget(null);
            setError(null);
          }}
        />
      )}
    </>
  );

  return { markReturned, askEditDueDate, askDelete: setTarget, ui };
}
