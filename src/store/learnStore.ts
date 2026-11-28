import { create } from 'zustand';

export type LearnArea = 'landing' | 'academy' | 'explorer';

export interface LearnStoreState {
  activeArea: LearnArea;
  currentModuleId: string;
  currentLessonId: string;
  selectedExplorerComponentId: string | null;
  completedLessonIds: string[];
  lastStudiedLessonId: string | null;

  // Actions
  setActiveArea: (area: LearnArea) => void;
  setCurrentLesson: (moduleId: string, lessonId: string) => void;
  setSelectedExplorerComponent: (compId: string | null) => void;
  markLessonCompleted: (lessonId: string) => void;
  markLessonIncomplete: (lessonId: string) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  isLessonCompleted: (lessonId: string) => boolean;
  resetProgress: () => void;
}

const STORAGE_KEY = 'corelab_learn_progress_v1';

function loadPersistedProgress(): { completed: string[]; lastStudied: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        lastStudied: typeof parsed.lastStudied === 'string' ? parsed.lastStudied : null,
      };
    }
  } catch {
    // Ignore storage parse errors
  }
  return { completed: [], lastStudied: null };
}

function savePersistedProgress(completed: string[], lastStudied: string | null) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        completed,
        lastStudied,
        timestamp: Date.now(),
      })
    );
  } catch {
    // Ignore storage write errors
  }
}

const initialPersisted = loadPersistedProgress();

export const useLearnStore = create<LearnStoreState>((set, get) => ({
  activeArea: 'landing',
  currentModuleId: 'mod-01',
  currentLessonId: 'mod-01-les-01',
  selectedExplorerComponentId: 'comp-alu',
  completedLessonIds: initialPersisted.completed,
  lastStudiedLessonId: initialPersisted.lastStudied,

  setActiveArea: (area) => set({ activeArea: area }),

  setCurrentLesson: (moduleId, lessonId) => {
    set({
      currentModuleId: moduleId,
      currentLessonId: lessonId,
      lastStudiedLessonId: lessonId,
      activeArea: 'academy',
    });
    savePersistedProgress(get().completedLessonIds, lessonId);
  },

  setSelectedExplorerComponent: (compId) => {
    set({
      selectedExplorerComponentId: compId,
      activeArea: 'explorer',
    });
  },

  markLessonCompleted: (lessonId) => {
    const current = get().completedLessonIds;
    if (!current.includes(lessonId)) {
      const next = [...current, lessonId];
      set({ completedLessonIds: next, lastStudiedLessonId: lessonId });
      savePersistedProgress(next, lessonId);
    } else {
      set({ lastStudiedLessonId: lessonId });
      savePersistedProgress(current, lessonId);
    }
  },

  markLessonIncomplete: (lessonId) => {
    const current = get().completedLessonIds;
    const next = current.filter((id) => id !== lessonId);
    set({ completedLessonIds: next });
    savePersistedProgress(next, get().lastStudiedLessonId);
  },

  toggleLessonCompleted: (lessonId) => {
    const current = get().completedLessonIds;
    const isDone = current.includes(lessonId);
    const next = isDone ? current.filter((id) => id !== lessonId) : [...current, lessonId];
    set({ completedLessonIds: next, lastStudiedLessonId: lessonId });
    savePersistedProgress(next, lessonId);
  },

  isLessonCompleted: (lessonId) => {
    return get().completedLessonIds.includes(lessonId);
  },

  resetProgress: () => {
    set({ completedLessonIds: [], lastStudiedLessonId: null, activeArea: 'landing' });
    savePersistedProgress([], null);
  },
}));
