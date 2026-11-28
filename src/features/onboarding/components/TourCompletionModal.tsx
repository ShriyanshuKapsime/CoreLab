import React from 'react';
import { CheckCircle2, RotateCcw, ArrowRight, X } from 'lucide-react';

interface TourCompletionModalProps {
  tourTitle: string;
  onRestart: () => void;
  onClose: () => void;
}

export const TourCompletionModal: React.FC<TourCompletionModalProps> = ({
  tourTitle,
  onRestart,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#161F2E] border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-2xl text-slate-100 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/50 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 block">
              Orientation Complete
            </span>
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
              {tourTitle}
            </h3>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
          You now know the primary controls, data flows, and inspection panels of this environment. You can restart this guided walkthrough at any time by clicking the <strong>Tour Guide</strong> button in the page toolbar.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#222E3F] hover:bg-[#2D3C52] text-slate-300 hover:text-white border border-[#3A4553] text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart Tour</span>
          </button>

          <button
            onClick={onClose}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-100 hover:bg-white text-slate-950 text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <span>Explore Environment</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
