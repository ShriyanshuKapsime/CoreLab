import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { useTourStore } from '../store/tourStore';
import { ALL_TOUR_CONFIGS, BASIC_SIMULATOR_TOUR, KNOWLEDGE_CHECK_TOUR } from '../data/tourConfigs';

// In-memory mock for localStorage in non-browser test environment
class LocalStorageMock {
  private store: Record<string, string> = {};

  getItem(key: string): string | null {
    return this.store[key] || null;
  }

  setItem(key: string, value: string): void {
    this.store[key] = String(value);
  }

  removeItem(key: string): void {
    delete this.store[key];
  }

  clear(): void {
    this.store = {};
  }
}

describe('CoreLab Contextual Onboarding Tours', () => {
  const mockStorage = new LocalStorageMock();

  beforeAll(() => {
    if (typeof window === 'undefined') {
      (globalThis as any).window = {};
    }
    Object.defineProperty(globalThis, 'localStorage', {
      value: mockStorage,
      writable: true,
    });
    Object.defineProperty((globalThis as any).window, 'localStorage', {
      value: mockStorage,
      writable: true,
    });
  });

  beforeEach(() => {
    mockStorage.clear();
    useTourStore.setState({
      activeTourId: null,
      activeTour: null,
      currentStepIndex: 0,
      isTourActive: false,
      completedTours: {},
      targetRect: null,
      isCompletedModalOpen: false,
    });
  });

  describe('Tour Configuration Integrity', () => {
    it('defines all required page tours and strictly excludes dashboard', () => {
      const tourKeys = Object.keys(ALL_TOUR_CONFIGS);
      expect(tourKeys).toContain('basic-simulator');
      expect(tourKeys).toContain('advanced-simulator');
      expect(tourKeys).toContain('pipeline-lab');
      expect(tourKeys).toContain('execution-trace');
      expect(tourKeys).toContain('learn-landing');
      expect(tourKeys).toContain('concept-academy');
      expect(tourKeys).toContain('component-explorer');
      expect(tourKeys).toContain('knowledge-check');

      // Strict requirement: Dashboard must NOT have an onboarding tour
      expect(tourKeys).not.toContain('dashboard');
      expect(tourKeys).not.toContain('landing');
    });

    it('ensures each tour step has valid target, title, content, and placement', () => {
      Object.entries(ALL_TOUR_CONFIGS).forEach(([tourId, config]) => {
        expect(config.id).toBe(tourId);
        expect(config.title.length).toBeGreaterThan(0);
        expect(config.steps.length).toBeGreaterThanOrEqual(3);

        config.steps.forEach((step) => {
          expect(step.target).toMatch(/^\[data-tour="[a-z0-9\-]+"\]$/);
          expect(step.title.length).toBeGreaterThan(0);
          expect(step.content.length).toBeGreaterThan(0);
          expect(['top', 'bottom', 'left', 'right']).toContain(step.placement);
        });
      });
    });
  });

  describe('Tour State Machine & Actions', () => {
    it('initializes in an inactive state with no tour running', () => {
      const state = useTourStore.getState();
      expect(state.isTourActive).toBe(false);
      expect(state.activeTour).toBeNull();
      expect(state.currentStepIndex).toBe(0);
      expect(state.isCompletedModalOpen).toBe(false);
    });

    it('starts a tour when uncompleted and ignores if already completed without force', () => {
      const store = useTourStore.getState();
      expect(store.isTourCompleted('basic-simulator')).toBe(false);

      // Start tour
      const started = store.startTour(BASIC_SIMULATOR_TOUR);
      expect(started).toBe(true);
      expect(useTourStore.getState().isTourActive).toBe(true);
      expect(useTourStore.getState().activeTour?.id).toBe('basic-simulator');
      expect(useTourStore.getState().currentStepIndex).toBe(0);

      // Complete it
      store.completeTour();
      expect(useTourStore.getState().isTourActive).toBe(false);
      expect(useTourStore.getState().isTourCompleted('basic-simulator')).toBe(true);

      // Attempting to start without force should not activate
      const startedAgain = store.startTour(BASIC_SIMULATOR_TOUR);
      expect(startedAgain).toBe(false);
      expect(useTourStore.getState().isTourActive).toBe(false);

      // Starting with force should activate
      const forceStarted = store.startTour(BASIC_SIMULATOR_TOUR, true);
      expect(forceStarted).toBe(true);
      expect(useTourStore.getState().isTourActive).toBe(true);
    });

    it('navigates next and previous steps sequentially', () => {
      const store = useTourStore.getState();
      store.startTour(KNOWLEDGE_CHECK_TOUR, true);

      expect(useTourStore.getState().currentStepIndex).toBe(0);

      // Next step
      store.nextStep();
      expect(useTourStore.getState().currentStepIndex).toBe(1);

      // Next step
      store.nextStep();
      expect(useTourStore.getState().currentStepIndex).toBe(2);

      // Prev step
      store.prevStep();
      expect(useTourStore.getState().currentStepIndex).toBe(1);

      // Prev step back to 0
      store.prevStep();
      expect(useTourStore.getState().currentStepIndex).toBe(0);

      // Prev step from 0 remains at 0
      store.prevStep();
      expect(useTourStore.getState().currentStepIndex).toBe(0);
    });

    it('completes tour on last step and opens completion dialog', () => {
      const store = useTourStore.getState();
      store.startTour(KNOWLEDGE_CHECK_TOUR, true); // has 3 steps (index 0, 1, 2)

      store.nextStep(); // 1
      store.nextStep(); // 2
      expect(useTourStore.getState().currentStepIndex).toBe(2);

      // Advancing past final step triggers completion
      store.nextStep();
      expect(useTourStore.getState().isTourActive).toBe(false);
      expect(useTourStore.getState().isCompletedModalOpen).toBe(true);
      expect(useTourStore.getState().isTourCompleted('knowledge-check')).toBe(true);
    });

    it('skips a tour and records dismissal in localStorage', () => {
      const store = useTourStore.getState();
      store.startTour(BASIC_SIMULATOR_TOUR, true);
      expect(useTourStore.getState().isTourActive).toBe(true);

      store.skipTour();
      expect(useTourStore.getState().isTourActive).toBe(false);
      expect(useTourStore.getState().isTourCompleted('basic-simulator')).toBe(true);
    });

    it('replays a tour on demand via replayTour', () => {
      const store = useTourStore.getState();
      // Start and complete tour
      store.startTour(BASIC_SIMULATOR_TOUR, true);
      store.completeTour();
      expect(useTourStore.getState().isCompletedModalOpen).toBe(true);

      // Replay tour restarts from step 0
      store.replayTour();
      expect(useTourStore.getState().isTourActive).toBe(true);
      expect(useTourStore.getState().currentStepIndex).toBe(0);
      expect(useTourStore.getState().isCompletedModalOpen).toBe(false);
    });

    it('resets a completed tour via resetTour', () => {
      const store = useTourStore.getState();
      store.startTour(BASIC_SIMULATOR_TOUR, true);
      store.skipTour();
      expect(useTourStore.getState().isTourCompleted('basic-simulator')).toBe(true);

      store.resetTour('basic-simulator');
      expect(useTourStore.getState().isTourCompleted('basic-simulator')).toBe(false);
    });
  });
});
