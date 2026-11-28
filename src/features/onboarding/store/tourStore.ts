import { create } from 'zustand';
import type { TourConfig, TourState } from '../types/tour.types';

const STORAGE_KEY = 'corelab_completed_tours_v1';

const getInitialCompletedTours = (): Record<string, boolean> => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveCompletedTours = (completed: Record<string, boolean>) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
  } catch {
    // Storage might be full or private browsing
  }
};

interface TourStore extends TourState {
  startTour: (config: TourConfig, force?: boolean) => boolean;
  nextStep: () => void;
  prevStep: () => void;
  skipTour: () => void;
  completeTour: () => void;
  closeCompletedModal: () => void;
  replayTour: () => void;
  resetTour: (tourId: string) => void;
  setTargetRect: (rect: DOMRect | null) => void;
  isTourCompleted: (tourId: string) => boolean;
}

export const useTourStore = create<TourStore>((set, get) => ({
  activeTourId: null,
  activeTour: null,
  currentStepIndex: 0,
  isTourActive: false,
  completedTours: getInitialCompletedTours(),
  targetRect: null,
  isCompletedModalOpen: false,

  isTourCompleted: (tourId: string) => {
    return !!get().completedTours[tourId];
  },

  startTour: (config: TourConfig, force = false) => {
    const { completedTours } = get();
    if (!force && completedTours[config.id]) {
      return false; // Already completed and not forced
    }

    set({
      activeTourId: config.id,
      activeTour: config,
      currentStepIndex: 0,
      isTourActive: true,
      targetRect: null,
      isCompletedModalOpen: false,
    });

    return true;
  },

  nextStep: () => {
    const { activeTour, currentStepIndex } = get();
    if (!activeTour) return;

    if (currentStepIndex < activeTour.steps.length - 1) {
      set({ currentStepIndex: currentStepIndex + 1, targetRect: null });
    } else {
      // Reached the end of the tour
      get().completeTour();
    }
  },

  prevStep: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1, targetRect: null });
    }
  },

  skipTour: () => {
    const { activeTourId, completedTours } = get();
    if (activeTourId) {
      const updated = { ...completedTours, [activeTourId]: true };
      saveCompletedTours(updated);
      set({
        completedTours: updated,
        isTourActive: false,
        activeTour: null,
        activeTourId: null,
        targetRect: null,
        isCompletedModalOpen: false,
      });
    } else {
      set({
        isTourActive: false,
        activeTour: null,
        activeTourId: null,
        targetRect: null,
        isCompletedModalOpen: false,
      });
    }
  },

  completeTour: () => {
    const { activeTourId, completedTours } = get();
    if (activeTourId) {
      const updated = { ...completedTours, [activeTourId]: true };
      saveCompletedTours(updated);
      set({
        completedTours: updated,
        isTourActive: false,
        targetRect: null,
        isCompletedModalOpen: true,
      });
    } else {
      set({
        isTourActive: false,
        targetRect: null,
        isCompletedModalOpen: true,
      });
    }
  },

  closeCompletedModal: () => {
    set({
      isCompletedModalOpen: false,
      activeTour: null,
      activeTourId: null,
      currentStepIndex: 0,
    });
  },

  replayTour: () => {
    const { activeTour } = get();
    if (activeTour) {
      set({
        currentStepIndex: 0,
        isTourActive: true,
        isCompletedModalOpen: false,
        targetRect: null,
      });
    }
  },

  resetTour: (tourId: string) => {
    const { completedTours } = get();
    const updated = { ...completedTours };
    delete updated[tourId];
    saveCompletedTours(updated);
    set({ completedTours: updated });
  },

  setTargetRect: (rect: DOMRect | null) => {
    set({ targetRect: rect });
  },
}));
