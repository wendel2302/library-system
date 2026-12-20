import { useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';

interface Options<T> {
  title: string;
  describe: (item: T) => string;
  remove: (item: T) => Promise<void>;
  onDeleted: () => void;
}

/** Confirmation-before-delete flow shared by the Books and Members pages. */
export function useDeleteDialog<T>({ title, describe, remove, onDeleted }: Options<T>) {
  const [target, setTarget] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setTarget(null);
    setError(null);
  };

  const confirm = async () => {
    if (!target) return;
    setBusy(true);
    setError(null);
    try {
      await remove(target);
      close();
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete');
    } finally {
      setBusy(false);
    }
  };

  const dialog = target ? (
    <ConfirmDialog title={title} message={describe(target)} confirmLabel="Delete" busy={busy} error={error} onConfirm={confirm} onCancel={close} />
  ) : null;

  return { ask: setTarget, dialog };
}
