export type AppView = 'path' | 'roots' | 'verses' | 'practice';

export type SpeechSpeed = 'normal' | 'slow';

export type WordClass = 'Isim (Kata Benda/Sifat)' | 'Fi\'il (Kata Kerja)' | 'Harf (Kata Tugas)' | 'Dhamir (Kata Ganti)';

export interface WordSegment {
  arabic: string;
  label: string;
  role: 'awalan' | 'inti' | 'akhiran';
}

export interface LessonItem {
  id: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  frequencyLabel: string;
  explanation: string;
  audioUrl?: string;
  segments?: WordSegment[];
  quranExample: {
    arabic: string;
    transliteration: string;
    translation: string;
    reference: string;
    audioUrl?: string;
  };
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  arabicPrompt?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningStage {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  focusSummary: string;
  estimatedMinutes: number;
  lessons: LessonItem[];
  checkpointQuiz: QuizQuestion[];
}

export interface RootDerivation {
  id: string;
  patternName: string;
  patternFormula: string;
  grammaticalRole: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  audioUrl?: string;
  exampleRef: string;
  exampleArabic: string;
  exampleTranslation: string;
  exampleAudioUrl?: string;
}

export interface RootFamily {
  id: string;
  rootLetters: string;
  rootTranslit: string;
  coreMeaning: string;
  quranFrequency: string;
  insight: string;
  derivations: RootDerivation[];
}

export interface VerseWordAnalysis {
  id: string;
  arabic: string;
  transliteration: string;
  literalMeaning: string;
  contextualMeaning: string;
  wordClass: WordClass;
  rootLetters: string;
  audioUrl?: string;
  segments: WordSegment[];
  note: string;
}

export interface SurahVerseBreakdown {
  id: string;
  surahName: string;
  surahArabic: string;
  verseNumber: number;
  fullArabic: string;
  fullTranslation: string;
  audioUrl?: string;
  contextTip: string;
  words: VerseWordAnalysis[];
  translationChunks: string[];
}

export interface UserProgress {
  completedStageIds: string[];
  masteredWordIds: string[];
  completedVerseIds: string[];
  quizStats: {
    answered: number;
    correct: number;
    sessionsCompleted: number;
  };
  streakDays: number;
  lastStudyDate: string;
  audioMuted: boolean;
  speechSpeed: SpeechSpeed;
}
