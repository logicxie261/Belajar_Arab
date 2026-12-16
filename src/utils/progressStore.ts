import { UserProgress } from '../types';

const STORAGE_KEY = 'miftah_qurani_progress_v1';

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialProgress(): UserProgress {
  return {
    completedStageIds: [],
    masteredWordIds: [],
    completedVerseIds: [],
    quizStats: {
      answered: 0,
      correct: 0,
      sessionsCompleted: 0,
    },
    streakDays: 1,
    lastStudyDate: getTodayDateString(),
    audioMuted: false,
    speechSpeed: 'normal',
  };
}

export function loadProgress(): UserProgress {
  const fallback = createInitialProgress();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;

    const today = getTodayDateString();
    let streakDays = typeof parsed.streakDays === 'number' && parsed.streakDays >= 1 ? parsed.streakDays : 1;
    const lastDate = typeof parsed.lastStudyDate === 'string' ? parsed.lastStudyDate : today;

    if (lastDate !== today) {
      const prev = new Date(lastDate);
      const curr = new Date(today);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        streakDays += 1;
      } else if (diffDays > 1) {
        streakDays = 1;
      }
    }

    return {
      completedStageIds: Array.isArray(parsed.completedStageIds) ? parsed.completedStageIds : [],
      masteredWordIds: Array.isArray(parsed.masteredWordIds) ? parsed.masteredWordIds : [],
      completedVerseIds: Array.isArray(parsed.completedVerseIds) ? parsed.completedVerseIds : [],
      quizStats: {
        answered: typeof parsed.quizStats?.answered === 'number' ? parsed.quizStats.answered : 0,
        correct: typeof parsed.quizStats?.correct === 'number' ? parsed.quizStats.correct : 0,
        sessionsCompleted:
          typeof parsed.quizStats?.sessionsCompleted === 'number' ? parsed.quizStats.sessionsCompleted : 0,
      },
      streakDays,
      lastStudyDate: today,
      audioMuted: Boolean(parsed.audioMuted),
      speechSpeed: parsed.speechSpeed === 'slow' ? 'slow' : 'normal',
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...progress,
        lastStudyDate: getTodayDateString(),
      })
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearProgress(): UserProgress {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}
