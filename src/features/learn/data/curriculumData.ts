import type {
  CurriculumModule,
  Lesson,
  ModuleProgressStats,
  OverallProgressStats
} from '../types/curriculum.types';
import { MODULE_01 } from './modules/module01';
import { MODULE_02 } from './modules/module02';
import { MODULE_03 } from './modules/module03';
import { MODULE_04 } from './modules/module04';
import { MODULE_05 } from './modules/module05';
import { MODULE_06 } from './modules/module06';

export const ALL_CURRICULUM_MODULES: CurriculumModule[] = [
  MODULE_01,
  MODULE_02,
  MODULE_03,
  MODULE_04,
  MODULE_05,
  MODULE_06
];

export function getAllModules(): CurriculumModule[] {
  return ALL_CURRICULUM_MODULES;
}

export function getModuleById(moduleId: string): CurriculumModule | undefined {
  return ALL_CURRICULUM_MODULES.find((m) => m.id === moduleId);
}

export function getLessonById(
  moduleId: string,
  lessonId: string
): { module: CurriculumModule; lesson: Lesson } | undefined {
  const mod = getModuleById(moduleId);
  if (!mod) return undefined;
  const les = mod.lessons.find((l) => l.id === lessonId);
  if (!les) return undefined;
  return { module: mod, lesson: les };
}

export function findLessonGlobally(
  lessonId: string
): { module: CurriculumModule; lesson: Lesson } | undefined {
  for (const mod of ALL_CURRICULUM_MODULES) {
    const les = mod.lessons.find((l) => l.id === lessonId);
    if (les) return { module: mod, lesson: les };
  }
  return undefined;
}

export function getNextAndPrevLesson(
  moduleId: string,
  lessonId: string
): {
  prev: { moduleId: string; lessonId: string; title: string } | null;
  next: { moduleId: string; lessonId: string; title: string } | null;
} {
  const currentMod = getModuleById(moduleId);
  if (!currentMod) return { prev: null, next: null };

  const lessonIdx = currentMod.lessons.findIndex((l) => l.id === lessonId);
  if (lessonIdx === -1) return { prev: null, next: null };

  let prev: { moduleId: string; lessonId: string; title: string } | null = null;
  let next: { moduleId: string; lessonId: string; title: string } | null = null;

  // Previous lesson
  if (lessonIdx > 0) {
    const prevLes = currentMod.lessons[lessonIdx - 1];
    prev = { moduleId: currentMod.id, lessonId: prevLes.id, title: prevLes.title };
  } else {
    // Check previous module's last lesson
    const modIdx = ALL_CURRICULUM_MODULES.findIndex((m) => m.id === moduleId);
    if (modIdx > 0) {
      const prevMod = ALL_CURRICULUM_MODULES[modIdx - 1];
      const lastLes = prevMod.lessons[prevMod.lessons.length - 1];
      if (lastLes) {
        prev = { moduleId: prevMod.id, lessonId: lastLes.id, title: lastLes.title };
      }
    }
  }

  // Next lesson
  if (lessonIdx < currentMod.lessons.length - 1) {
    const nextLes = currentMod.lessons[lessonIdx + 1];
    next = { moduleId: currentMod.id, lessonId: nextLes.id, title: nextLes.title };
  } else {
    // Check next module's first lesson
    const modIdx = ALL_CURRICULUM_MODULES.findIndex((m) => m.id === moduleId);
    if (modIdx < ALL_CURRICULUM_MODULES.length - 1) {
      const nextMod = ALL_CURRICULUM_MODULES[modIdx + 1];
      const firstLes = nextMod.lessons[0];
      if (firstLes) {
        next = { moduleId: nextMod.id, lessonId: firstLes.id, title: firstLes.title };
      }
    }
  }

  return { prev, next };
}

export function getModuleProgress(
  moduleId: string,
  completedLessonIds: string[]
): ModuleProgressStats {
  const mod = getModuleById(moduleId);
  if (!mod) {
    return {
      moduleId,
      totalLessons: 0,
      completedLessons: 0,
      percentage: 0,
      completionPercentage: 0,
      isCompleted: false,
      isFullyCompleted: false
    };
  }

  const total = mod.lessons.length;
  const completed = mod.lessons.filter((l) => completedLessonIds.includes(l.id)).length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    moduleId,
    totalLessons: total,
    completedLessons: completed,
    percentage,
    completionPercentage: percentage,
    isCompleted: completed === total && total > 0,
    isFullyCompleted: completed === total && total > 0
  };
}

export function getOverallProgress(
  completedLessonIds: string[],
  lastStudiedLessonId: string | null
): OverallProgressStats {
  const allModules = getAllModules();
  let totalLessons = 0;
  let completedCount = 0;

  const moduleStats = allModules.map((mod) => {
    const stats = getModuleProgress(mod.id, completedLessonIds);
    totalLessons += stats.totalLessons;
    completedCount += stats.completedLessons;
    return stats;
  });

  const percentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  let nextLessonToStudy: { moduleId: string; lessonId: string; title: string } | null = null;

  if (lastStudiedLessonId) {
    const found = findLessonGlobally(lastStudiedLessonId);
    if (found && !completedLessonIds.includes(found.lesson.id)) {
      nextLessonToStudy = {
        moduleId: found.module.id,
        lessonId: found.lesson.id,
        title: found.lesson.title
      };
    } else if (found) {
      const { next } = getNextAndPrevLesson(found.module.id, found.lesson.id);
      if (next) {
        nextLessonToStudy = next;
      }
    }
  }

  if (!nextLessonToStudy) {
    // Find first uncompleted lesson
    for (const mod of allModules) {
      const uncompleted = mod.lessons.find((l) => !completedLessonIds.includes(l.id));
      if (uncompleted) {
        nextLessonToStudy = {
          moduleId: mod.id,
          lessonId: uncompleted.id,
          title: uncompleted.title
        };
        break;
      }
    }
  }

  return {
    totalModules: allModules.length,
    totalModulesCount: allModules.length,
    completedModulesCount: moduleStats.filter((m) => m.isCompleted).length,
    totalLessons,
    completedLessons: completedCount,
    remainingLessons: totalLessons - completedCount,
    percentage,
    overallPercentage: percentage,
    moduleStats,
    lastStudiedLessonId,
    nextLessonToStudy
  };
}
