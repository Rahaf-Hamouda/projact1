import React from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  blockedMessage?: string;
  confirmLabel?: string;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  blockedMessage,
  confirmLabel = 'تأكيد الحذف',
}) => {
  const isBlocked = Boolean(blockedMessage);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="space-y-5">
        <div
          className={`flex items-start gap-3 p-4 rounded-xl border ${
            isBlocked
              ? 'bg-[var(--warning-soft)] border-[var(--warning-border)] text-[var(--text-primary)]'
              : 'bg-[var(--danger-soft)] border-[var(--danger-border)] text-[var(--text-primary)]'
          }`}
        >
          {isBlocked ? (
            <ShieldAlert className="w-6 h-6 shrink-0 text-[var(--color-warning)] mt-0.5" />
          ) : (
            <AlertTriangle className="w-6 h-6 shrink-0 text-[var(--color-danger)] mt-0.5" />
          )}
          <div className="text-sm leading-relaxed">
            <p className="font-medium">{isBlocked ? blockedMessage : message}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-medium rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
          >
            {isBlocked ? 'حسناً، فهمت' : 'إلغاء'}
          </button>
          {!isBlocked && (
            <button
              type="button"
              onClick={onConfirm}
              className="px-4 py-2.5 text-sm font-semibold rounded-xl bg-[var(--color-danger)] text-[var(--color-on-danger)] hover:opacity-90 transition-opacity cursor-pointer"
            >
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};
