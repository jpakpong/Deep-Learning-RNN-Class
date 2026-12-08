import { CourseProgress } from '../types/curriculum';

const STORAGE_KEY = 'rnn_digital_textbook_progress_v1';

const DEFAULT_PROGRESS: CourseProgress = {
  currentPageId: 1,
  completedIds: [],
  bookmarkedIds: [],
  quizResults: {},
  lastVisitedAt: new Date().toISOString(),
};

export function loadProgress(): CourseProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<CourseProgress>;
    return {
      currentPageId:
        typeof parsed.currentPageId === 'number' &&
        parsed.currentPageId >= 1 &&
        parsed.currentPageId <= 49
          ? parsed.currentPageId
          : 1,
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds.filter((n) => typeof n === 'number')
        : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds)
        ? parsed.bookmarkedIds.filter((n) => typeof n === 'number')
        : [],
      quizResults:
        parsed.quizResults && typeof parsed.quizResults === 'object'
          ? parsed.quizResults
          : {},
      lastVisitedAt:
        typeof parsed.lastVisitedAt === 'string'
          ? parsed.lastVisitedAt
          : new Date().toISOString(),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: CourseProgress): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...progress,
        lastVisitedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota or private browsing errors cleanly
  }
}

export function resetProgressStorage(): CourseProgress {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return { ...DEFAULT_PROGRESS, lastVisitedAt: new Date().toISOString() };
}
