import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerBadge?: React.ReactNode;
  wide?: boolean;
  children: React.ReactNode;
}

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
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-end lg:items-center justify-center modal-backdrop lg:p-5"
      onClick={onClose}
    >
      <div
        className={`w-full ${wide ? 'max-w-md lg:max-w-5xl' : 'max-w-md lg:max-w-xl'} modal-surface rounded-t-3xl lg:rounded-3xl flex flex-col max-h-[90dvh] safe-pb animate-sheet-up overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-sky-400 via-indigo-500 to-emerald-400 shrink-0" />

        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-2 pb-0.5 lg:hidden">
          <div className="w-10 h-1 rounded-full bg-slate-400/40" />
        </div>

        {/* Sticky Header */}
        <div className="flex items-start justify-between gap-3 px-4 lg:px-5 pt-2.5 lg:pt-3.5 pb-3 border-b border-white/10">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base lg:text-lg font-extrabold gemini-text truncate">{title}</h2>
              {headerBadge}
            </div>
            {subtitle && (
              <p className="text-xs text-slate-400 mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            title="Close (Esc)"
            className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white active:scale-95 transition border border-white/10 flex items-center gap-1 text-[11px] font-bold cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Esc</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 px-4 lg:px-5 py-3.5 no-scrollbar">{children}</div>
      </div>
    </div>,
    document.body
  );
};
