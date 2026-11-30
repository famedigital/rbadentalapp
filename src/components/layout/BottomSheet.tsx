import React from 'react';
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
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-black/70 backdrop-blur-md lg:p-6"
      onClick={onClose}
    >
      <div
        className={`w-full ${wide ? 'max-w-md lg:max-w-5xl' : 'max-w-md lg:max-w-xl'} glass-panel rounded-t-3xl lg:rounded-3xl shadow-2xl flex flex-col max-h-[88dvh] safe-pb animate-sheet-up`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-2.5 pb-1 lg:hidden">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>

        {/* Sticky Header */}
        <div className="flex items-start justify-between gap-3 px-4 lg:px-5 pt-2 lg:pt-4 pb-3 border-b border-white/10">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold gemini-text truncate">{title}</h2>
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
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white active:scale-95 transition border border-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 px-4 lg:px-5 py-3.5 no-scrollbar">{children}</div>
      </div>
    </div>
  );
};
