import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerBadge?: React.ReactNode;
  /** Wider patient/detail drawers (desktop ~640px). */
  wide?: boolean;
  children: React.ReactNode;
}

/**
 * Right sidebar drawer (Pacely-style). Replaces centered modal chrome.
 * Escape / backdrop click closes. Body scroll locked while open.
 */
export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  headerBadge,
  wide = false,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[80] flex justify-end" role="presentation">
      <button
        type="button"
        aria-label="Close panel"
        className="absolute inset-0 modal-backdrop os-drawer-backdrop border-0 cursor-pointer"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-[1] h-full w-full ${
          wide
            ? 'max-w-[min(100vw,48rem)] lg:max-w-[min(52vw,46rem)]'
            : 'max-w-[min(100vw,26rem)] lg:max-w-[30rem]'
        } modal-surface rounded-none border-y-0 border-r-0 border-l border-[var(--os-line-2)] flex flex-col safe-pb os-drawer-in overflow-hidden shadow-[var(--os-shadow-lg)]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-3.5 lg:px-4 pt-3 pb-2.5 border-b border-[var(--os-line)]">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-[15px] lg:text-base font-extrabold text-[var(--os-ink)] truncate">
                {title}
              </h2>
              {headerBadge}
            </div>
            {subtitle && (
              <p className="text-[11px] text-[var(--os-ink-soft)] mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            title="Close (Esc)"
            className="px-2 py-1 rounded-lg bg-[var(--os-card-2)] hover:bg-[var(--os-card-3)] text-[var(--os-ink-soft)] hover:text-[var(--os-ink)] active:scale-95 transition border border-[var(--os-line)] flex items-center gap-1 text-[11px] font-bold cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Esc</span>
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-3.5 lg:px-4 py-2.5 no-scrollbar">{children}</div>
      </aside>
    </div>,
    document.body
  );
};
