import React, { useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { TourStep } from '../types/tour.types';

interface TourTooltipProps {
  step: TourStep;
  currentStepIndex: number;
  totalSteps: number;
  targetRect: DOMRect | null;
  tourSubtitle: string;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
  onClose: () => void;
}

export const TourTooltip: React.FC<TourTooltipProps> = ({
  step,
  currentStepIndex,
  totalSteps,
  targetRect,
  tourSubtitle,
  onNext,
  onPrev,
  onSkip,
  onClose,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [stylePos, setStylePos] = useState<React.CSSProperties>({});
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === totalSteps - 1;

  useLayoutEffect(() => {
    const isMobile = window.innerWidth < 640;
    const cardEl = cardRef.current;
    const cardH = cardEl ? cardEl.offsetHeight : 220;
    const cardW = isMobile ? window.innerWidth - 32 : 384;

    if (!targetRect || step.placement === 'center') {
      // Center in screen
      setStylePos({
        position: 'fixed',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        width: isMobile ? 'calc(100vw - 32px)' : '384px',
      });
      return;
    }

    if (isMobile) {
      // Mobile positioning: avoid covering the target element!
      const targetMidY = targetRect.top + targetRect.height / 2;
      const screenMidY = window.innerHeight / 2;

      if (targetMidY > screenMidY) {
        // Target is in bottom half -> Place tooltip near the top
        setStylePos({
          position: 'fixed',
          top: '72px',
          left: '16px',
          right: '16px',
          width: 'auto',
        });
      } else {
        // Target is in top half -> Place tooltip near bottom
        setStylePos({
          position: 'fixed',
          bottom: '20px',
          left: '16px',
          right: '16px',
          width: 'auto',
        });
      }
      return;
    }

    // Tablet & Desktop Positioning
    const placement = step.placement || 'bottom';
    let top = 0;
    let left = 0;
    const margin = 14;

    if (placement === 'bottom') {
      top = targetRect.bottom + margin;
      left = targetRect.left + targetRect.width / 2 - cardW / 2;
      // If overflows bottom, flip to top
      if (top + cardH > window.innerHeight - 16) {
        top = targetRect.top - cardH - margin;
      }
    } else if (placement === 'top') {
      top = targetRect.top - cardH - margin;
      left = targetRect.left + targetRect.width / 2 - cardW / 2;
      // If overflows top, flip to bottom
      if (top < 64) {
        top = targetRect.bottom + margin;
      }
    } else if (placement === 'left') {
      left = targetRect.left - cardW - margin;
      top = targetRect.top + targetRect.height / 2 - cardH / 2;
      // If overflows left, flip to right
      if (left < 16) {
        left = targetRect.right + margin;
      }
    } else if (placement === 'right') {
      left = targetRect.right + margin;
      top = targetRect.top + targetRect.height / 2 - cardH / 2;
      // If overflows right, flip to left
      if (left + cardW > window.innerWidth - 16) {
        left = targetRect.left - cardW - margin;
      }
    }

    // Safety clamps
    const clampedLeft = Math.max(16, Math.min(left, window.innerWidth - cardW - 16));
    const clampedTop = Math.max(64, Math.min(top, window.innerHeight - cardH - 16));

    setStylePos({
      position: 'fixed',
      top: `${clampedTop}px`,
      left: `${clampedLeft}px`,
      width: `${cardW}px`,
    });
  }, [targetRect, step.placement, currentStepIndex]);

  return (
    <div
      ref={cardRef}
      style={stylePos}
      className="z-50 bg-[#161F2E]/98 backdrop-blur-xl border border-[#374151] rounded-2xl shadow-2xl p-4 sm:p-5 text-slate-100 animate-in fade-in zoom-in-95 duration-200 pointer-events-auto"
      role="dialog"
      aria-modal="true"
    >
      {/* Top Progress Track */}
      <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden mb-3.5">
        <div
          className="h-full bg-gradient-to-r from-slate-400 via-slate-200 to-white transition-all duration-300"
          style={{ width: `${((currentStepIndex + 1) / totalSteps) * 100}%` }}
        />
      </div>

      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          {step.badge ? (
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wide uppercase bg-[#263342] text-slate-200 border border-[#3A4553]">
              {step.badge}
            </span>
          ) : (
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
              {tourSubtitle}
            </span>
          )}
          <span className="text-xs font-mono font-semibold text-slate-400">
            {currentStepIndex + 1}/{totalSteps}
          </span>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          title="Close Tour"
          aria-label="Close Tour"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Title & Body */}
      <h3 className="text-sm sm:text-base font-bold text-white tracking-tight mb-1.5">
        {step.title}
      </h3>
      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
        {step.content}
      </p>

      {/* Footer Controls */}
      <div className="flex items-center justify-between pt-2 border-t border-[#263342] text-xs">
        <button
          onClick={onSkip}
          className="text-slate-400 hover:text-white transition-colors cursor-pointer font-medium"
        >
          Skip Tour
        </button>

        <div className="flex items-center gap-2">
          {!isFirstStep && (
            <button
              onClick={onPrev}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#222E3F] hover:bg-[#2D3C52] text-slate-300 hover:text-white border border-[#3A4553] font-semibold transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}

          <button
            onClick={onNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-white text-slate-950 font-bold transition-all shadow-sm cursor-pointer"
          >
            <span>{isLastStep ? 'Finish Tour' : 'Next'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
