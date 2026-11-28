export type TourPlacement = 'top' | 'bottom' | 'left' | 'right' | 'center';

export interface TourStep {
  /** CSS selector or data-tour attribute (e.g. '[data-tour="program-selector"]') */
  target: string;
  title: string;
  content: string;
  placement?: TourPlacement;
  spotlightPadding?: number;
  /** Optional hook run before highlighting step (e.g. to switch a tab or prepare state) */
  beforeStep?: () => void | Promise<void>;
  /** Optional interactive badge or hint text */
  badge?: string;
}

export interface TourConfig {
  id: string;
  title: string;
  subtitle: string;
  description?: string;
  steps: TourStep[];
}

export interface TourState {
  activeTourId: string | null;
  activeTour: TourConfig | null;
  currentStepIndex: number;
  isTourActive: boolean;
  completedTours: Record<string, boolean>;
  targetRect: DOMRect | null;
  isCompletedModalOpen: boolean;
}
