import React from 'react';
import { HelpCircle } from 'lucide-react';
import { useTourStore } from '../store/tourStore';
import { ALL_TOUR_CONFIGS } from '../data/tourConfigs';

interface TourReplayButtonProps {
  tourId: string;
  label?: string;
  className?: string;
}

export const TourReplayButton: React.FC<TourReplayButtonProps> = ({
  tourId,
  label = 'Tour Guide',
  className = '',
}) => {
  const { startTour, isTourActive } = useTourStore();

  const handleStart = () => {
    const config = ALL_TOUR_CONFIGS[tourId];
    if (config) {
      startTour(config, true); // force replay
    }
  };

  return (
    <button
      onClick={handleStart}
      disabled={isTourActive}
      className={`inline-flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1 text-xs font-semibold rounded-lg bg-[#18202F] hover:bg-[#222E42] text-slate-300 hover:text-white border border-slate-700/80 transition-colors cursor-pointer shadow-xs shrink-0 ${className} ${
        isTourActive ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      title={`Replay ${label} Walkthrough`}
      aria-label={`Replay ${label} Walkthrough`}
    >
      <HelpCircle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
};
