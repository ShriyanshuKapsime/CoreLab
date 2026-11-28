import { useEffect } from 'react';
import { useTourStore } from '../store/tourStore';
import { ALL_TOUR_CONFIGS } from '../data/tourConfigs';

export const usePageTour = (tourId: string, autoStartDelay = 450) => {
  const { startTour, isTourCompleted, isTourActive, activeTourId } = useTourStore();

  useEffect(() => {
    // Check if tour already completed or already active
    if (isTourCompleted(tourId) || isTourActive) {
      return;
    }

    const config = ALL_TOUR_CONFIGS[tourId];
    if (!config) return;

    const timer = window.setTimeout(() => {
      startTour(config, false);
    }, autoStartDelay);

    return () => clearTimeout(timer);
  }, [tourId, isTourCompleted, isTourActive, startTour, autoStartDelay]);

  const restartTour = () => {
    const config = ALL_TOUR_CONFIGS[tourId];
    if (config) {
      startTour(config, true);
    }
  };

  return {
    restartTour,
    isTourActive: isTourActive && activeTourId === tourId,
    isCompleted: isTourCompleted(tourId),
  };
};
