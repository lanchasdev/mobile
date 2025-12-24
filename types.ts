
export type Language = 'ES' | 'EN' | 'FR' | 'PT' | 'IT' | 'DE';

export type AppView = 'HOME' | 'GAMES' | 'SETTINGS' | 'BKM' | 'QUIZ_MAP' | 'QUIZ_PLAY' | 'QUIZ_RESULT' | 'WYR_MODES' | 'WYR_PLAY' | 'PROGRESS';

export interface Character {
  id: string;
  name: string;
  image: string;
  description: Record<Language, string>;
}

export interface Question {
  id: number;
  season: number;
  text: Record<Language, string>;
  options: Record<Language, string[]>;
  correct: number;
  points: number;
  image?: string;
}

export interface Situation {
  id: string;
  optionA: Record<Language, string>;
  optionB: Record<Language, string>;
  contextA: Record<Language, string>;
  contextB: Record<Language, string>;
  imageA: string;
  imageB: string;
}

export interface QuizLevel {
  id: number;
  season: number;
  title: Record<Language, string>;
  unlocked: boolean;
  completed: boolean;
  highScore: number;
  image: string;
  questionIds: number[];
}

export interface Achievement {
  id: string;
  icon: string;
  color: string;
  requirement: (stats: UserStats) => boolean;
}

export interface UserStats {
  globalScore: number;
  quizLevels: Record<number, { completed: boolean; highScore: number }>;
  bkmHistory: { besado: number; casado: number; matado: number };
  wyrHistory: { total: number; matches: number };
  achievements: string[];
}

