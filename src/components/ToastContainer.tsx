import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { ToastItem } from '../types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  return (
    <div
      className="fixed bottom-5 left-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const styleMap = {
            success: {
              border: 'border-[var(--success-border)]',
              iconColor: 'text-[var(--color-success)]',
              softBg: 'bg-[var(--success-soft)]',
              Icon: CheckCircle2,
            },
            warning: {
              border: 'border-[var(--warning-border)]',
              iconColor: 'text-[var(--color-warning)]',
              softBg: 'bg-[var(--warning-soft)]',
              Icon: AlertTriangle,
            },
            danger: {
              border: 'border-[var(--danger-border)]',
              iconColor: 'text-[var(--color-danger)]',
              softBg: 'bg-[var(--danger-soft)]',
              Icon: XCircle,
            },
            info: {
              border: 'border-[var(--primary-border)]',
              iconColor: 'text-[var(--color-primary)]',
              softBg: 'bg-[var(--primary-soft)]',
              Icon: Info,
            },
          }[toast.type];

          const Icon = styleMap.Icon;

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: -24, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border ${styleMap.border} bg-[var(--bg-surface)] text-[var(--text-primary)]`}
              style={{ boxShadow: 'var(--shadow-modal)' }}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${styleMap.softBg} ${styleMap.iconColor}`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-sm font-medium flex-1 leading-snug">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="إغلاق الإشعار"
                className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
