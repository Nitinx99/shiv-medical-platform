import React from 'react';
import { X } from 'lucide-react';

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#dcdbe6] dark:border-[#2d2942]">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-[#171422] dark:text-[#f2f0f8]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-[#565269] dark:text-[#b7b3c9] mt-1">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      )}
    </div>
  );
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  size = 'lg',
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  size?: 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}) {
  if (!open) return null;
  const maxW =
    size === 'md' ? 'max-w-lg' : size === 'xl' ? 'max-w-4xl' : 'max-w-2xl';
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#11101a]/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={`w-full ${maxW} max-h-[90vh] flex flex-col bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-2xl shadow-xl overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#dcdbe6] dark:border-[#2d2942]">
          <div>
            <h2
              id="modal-title"
              className="text-lg font-semibold text-[#171422] dark:text-[#f2f0f8]"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#565269] dark:text-[#b7b3c9] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-lg text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl">
      <div className="w-11 h-11 rounded-xl bg-[#f5f3fa] dark:bg-[#221f33] text-[#5425a8] dark:text-[#a07de0] flex items-center justify-center mb-3">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8]">{title}</h3>
      <p className="text-sm text-[#565269] dark:text-[#b7b3c9] max-w-md mt-1">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ToastNotice({
  notice,
  onDismiss,
}: {
  notice: { type: 'success' | 'error'; message: string } | null;
  onDismiss: () => void;
}) {
  if (!notice) return null;
  const isErr = notice.type === 'error';
  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 max-w-sm flex items-start gap-3 px-4 py-3 rounded-xl border text-sm shadow-lg ${
        isErr
          ? 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-900 dark:text-red-100'
          : 'bg-white dark:bg-[#191726] border-[#c4c6d0] dark:border-[#3e385c] text-[#171422] dark:text-[#f2f0f8]'
      }`}
    >
      <span className="flex-1 leading-snug">{notice.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-current opacity-60 hover:opacity-100 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function StatusText({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'success' | 'warning' | 'danger' | 'accent' | 'neutral';
}) {
  const color =
    tone === 'success'
      ? 'text-emerald-700 dark:text-emerald-400'
      : tone === 'warning'
        ? 'text-amber-700 dark:text-amber-400'
        : tone === 'danger'
          ? 'text-red-700 dark:text-red-400'
          : tone === 'accent'
            ? 'text-[#5425a8] dark:text-[#b799ec]'
            : 'text-[#565269] dark:text-[#b7b3c9]';
  return <span className={`text-xs font-semibold ${color}`}>{label}</span>;
}

export const inputClass =
  'w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#141220] text-[#171422] dark:text-[#f2f0f8] placeholder:text-[#76728a] focus:outline-none focus:ring-2 focus:ring-[#5425a8]/35 focus:border-[#5425a8]';

export const labelClass =
  'block text-xs font-medium text-[#565269] dark:text-[#b7b3c9] mb-1.5';

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#5425a8] hover:bg-[#451c8f] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5425a8] focus-visible:ring-offset-2';

export const btnSecondary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] hover:bg-[#efecf6] dark:hover:bg-[#221f33] text-[#171422] dark:text-[#f2f0f8] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export const btnDanger =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50';
