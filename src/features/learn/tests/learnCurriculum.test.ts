import { describe, it, expect, beforeEach } from 'vitest';
import {
  getAllModules,
  getModuleById,
  getLessonById,
  getNextAndPrevLesson,
  getModuleProgress,
  getOverallProgress
} from '../data/curriculumData';
import {
  getAllExplorerComponents,
  getExplorerComponentById,
  getExplorerComponentsByCategory
} from '../data/componentExplorerData';
import { useLearnStore } from '../../../store/learnStore';

describe('CoreLab Learn Centre Curriculum & Store Tests', () => {
  beforeEach(() => {
    useLearnStore.getState().resetProgress();
  });

  describe('Curriculum Data Integrity', () => {
    it('should contain exactly 6 academic curriculum modules', () => {
      const modules = getAllModules();
      expect(modules).toHaveLength(6);
      expect(modules.map((m) => m.number)).toEqual([1, 2, 3, 4, 5, 6]);
    });

    it('should contain exactly 57 lessons across all 6 modules', () => {
      const modules = getAllModules();
      const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
      expect(totalLessons).toBe(57);
      expect(modules[0].lessons).toHaveLength(7);  // Module 1: 7 lessons
      expect(modules[1].lessons).toHaveLength(8);  // Module 2: 8 lessons
      expect(modules[2].lessons).toHaveLength(9);  // Module 3: 9 lessons
      expect(modules[3].lessons).toHaveLength(10); // Module 4: 10 lessons
      expect(modules[4].lessons).toHaveLength(11); // Module 5: 11 lessons
      expect(modules[5].lessons).toHaveLength(12); // Module 6: 12 lessons
    });

    it('should have valid quiz questions with correct answer indices for all lessons', () => {
      const modules = getAllModules();
      for (const mod of modules) {
        for (const les of mod.lessons) {
          expect(les.objectives.length).toBeGreaterThanOrEqual(1);
          expect(les.theory.sections.length).toBeGreaterThanOrEqual(1);
          expect(les.summary.keyTakeaways.length).toBeGreaterThanOrEqual(1);
          expect(les.quiz.length).toBeGreaterThanOrEqual(1);

          for (const q of les.quiz) {
            const ans = q.correctAnswerIndex ?? q.correctIndex;
            expect(q.options.length).toBeGreaterThanOrEqual(2);
            expect(ans).toBeGreaterThanOrEqual(0);
            expect(ans!).toBeLessThan(q.options.length);
            expect(q.explanation).toBeTruthy();
          }
        }
      }
    });

    it('should correctly lookup modules and lessons by ID', () => {
      const mod1 = getModuleById('mod-01');
      expect(mod1).toBeDefined();
      expect(mod1?.title).toContain('Computer Fundamentals');

      const lesData = getLessonById('mod-01', 'mod-01-les-01');
      expect(lesData).toBeDefined();
      expect(lesData?.lesson.title).toContain('Introduction to Computer Organisation');
    });

    it('should correctly determine previous and next lessons across module boundaries', () => {
      // Last lesson of Module 1 -> First lesson of Module 2
      const mod1Last = getLessonById('mod-01', 'mod-01-les-07');
      expect(mod1Last).toBeDefined();
      const nav1 = getNextAndPrevLesson('mod-01', 'mod-01-les-07');
      expect(nav1.prev?.lessonId).toBe('mod-01-les-06');
      expect(nav1.next?.moduleId).toBe('mod-02');
      expect(nav1.next?.lessonId).toBe('mod-02-les-01');

      // First lesson of Module 1 has no previous
      const navFirst = getNextAndPrevLesson('mod-01', 'mod-01-les-01');
      expect(navFirst.prev).toBeNull();
      expect(navFirst.next?.lessonId).toBe('mod-01-les-02');

      // Last lesson of Module 6 has no next
      const navLast = getNextAndPrevLesson('mod-06', 'mod-06-les-12');
      expect(navLast.next).toBeNull();
      expect(navLast.prev?.lessonId).toBe('mod-06-les-11');
    });

    it('should compute module progress and overall progress percentages correctly', () => {
      const completed = ['mod-01-les-01', 'mod-01-les-02'];
      const modProgress = getModuleProgress('mod-01', completed);
      expect(modProgress.totalLessons).toBe(7);
      expect(modProgress.completedLessons).toBe(2);
      expect(modProgress.completionPercentage).toBe(29); // 2/7 = 28.57% -> 29%
      expect(modProgress.isFullyCompleted).toBe(false);

      const overall = getOverallProgress(completed, 'mod-01-les-02');
      expect(overall.totalLessons).toBe(57);
      expect(overall.completedLessons).toBe(2);
      expect(overall.overallPercentage).toBe(4); // 2/57 = 3.5% -> 4%
      expect(overall.nextLessonToStudy?.lessonId).toBe('mod-01-les-03');
    });
  });

  describe('Component Explorer Data Integrity', () => {
    it('should contain 15 components across 4 categories', () => {
      const components = getAllExplorerComponents();
      expect(components).toHaveLength(15);

      const processing = getExplorerComponentsByCategory('processing');
      expect(processing).toHaveLength(3); // ALU, CU, FLAGS

      const registers = getExplorerComponentsByCategory('registers');
      expect(registers).toHaveLength(6); // PC, IR, ACC, R0, MAR, MDR

      const memory = getExplorerComponentsByCategory('memory');
      expect(memory).toHaveLength(2); // RAM, ROM

      const datapath = getExplorerComponentsByCategory('datapath');
      expect(datapath).toHaveLength(4); // INTERNAL_BUS, ADDR_BUS, DATA_BUS, MUXES
    });

    it('should lookup component by id and key correctly', () => {
      const alu = getExplorerComponentById('comp-alu');
      expect(alu).toBeDefined();
      expect(alu?.name).toContain('Arithmetic Logic Unit');
      expect(alu?.componentKey).toBe('ALU');

      const ram = getExplorerComponentById('comp-ram');
      expect(ram).toBeDefined();
      expect(ram?.specs.find((s) => s.label === 'Physical Capacity')?.value).toContain('256 Bytes');
    });
  });

  describe('learnStore State Management', () => {
    it('should mark lessons completed and persist state', () => {
      const store = useLearnStore.getState();
      expect(store.isLessonCompleted('mod-01-les-01')).toBe(false);

      store.markLessonCompleted('mod-01-les-01');
      expect(useLearnStore.getState().isLessonCompleted('mod-01-les-01')).toBe(true);
      expect(useLearnStore.getState().completedLessonIds).toContain('mod-01-les-01');
      expect(useLearnStore.getState().lastStudiedLessonId).toBe('mod-01-les-01');

      store.toggleLessonCompleted('mod-01-les-01');
      expect(useLearnStore.getState().isLessonCompleted('mod-01-les-01')).toBe(false);

      store.toggleLessonCompleted('mod-01-les-01');
      expect(useLearnStore.getState().isLessonCompleted('mod-01-les-01')).toBe(true);

      store.markLessonIncomplete('mod-01-les-01');
      expect(useLearnStore.getState().isLessonCompleted('mod-01-les-01')).toBe(false);
    });

    it('should update active area and navigation coordinates', () => {
      const store = useLearnStore.getState();
      store.setActiveArea('explorer');
      expect(useLearnStore.getState().activeArea).toBe('explorer');

      store.setSelectedExplorerComponent('comp-alu');
      expect(useLearnStore.getState().selectedExplorerComponentId).toBe('comp-alu');

      store.setCurrentLesson('mod-03', 'mod-03-les-05');
      expect(useLearnStore.getState().currentModuleId).toBe('mod-03');
      expect(useLearnStore.getState().currentLessonId).toBe('mod-03-les-05');
      expect(useLearnStore.getState().lastStudiedLessonId).toBe('mod-03-les-05');

      store.resetProgress();
      expect(useLearnStore.getState().completedLessonIds).toHaveLength(0);
      expect(useLearnStore.getState().activeArea).toBe('landing');
    });
  });
});
