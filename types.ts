
export type Language = 'ES' | 'EN' | 'FR' | 'PT' | 'IT' | 'DE' | 'ZH';

export type AppView = 'HOME' | 'GAMES' | 'SETTINGS' | 'BKM' | 'QUIZ_MAP' | 'QUIZ_PLAY' | 'QUIZ_RESULT' | 'WYR_MODES' | 'WYR_PLAY' | 'PROGRESS' | 'CHARACTER_QUIZ_PLAY' | 'CHARACTER_QUIZ_RESULT' | 'CHARACTER_GUESS_MENU' | 'CHARACTER_GUESS_PLAY';

export interface Character {
  id: string;
  name: Record<Language, string>;
  image: string;
  description: Record<Language, string>;
  isVillain?: boolean; // Para desempate: villanos tienen más afinidad oscura
  leadership?: number; // Para desempate: héroes tienen más liderazgo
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

export interface CharacterQuizQuestion {
  id: number;
  text: Record<Language, string>;
  options: Record<Language, string[]>;
  points: Record<string, number>; // characterId -> puntos que suma esta opción
}

export interface UserStats {
  globalScore: number;
  quizLevels: Record<number, { completed: boolean; highScore: number }>;
  bkmHistory: { besado: number; casado: number; matado: number };
  wyrHistory: { total: number; matches: number };
  characterQuizHistory: Record<string, number>; // characterId -> veces que ha sido resultado
  characterGuessProgress?: Record<string, boolean>; // characterId -> completado
  achievements: string[];
}

