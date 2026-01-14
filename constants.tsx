
import { Character, QuizLevel, Situation, Question, Achievement, CharacterQuizQuestion } from './types';

const charactersData = require('./data/characters.json');
const questionsData = require('./data/questions.json');
const quizLevelsData = require('./data/quiz-levels.json');
const situationsData = require('./data/situations.json');
const characterQuizData = require('./data/character-quiz.json');

export const CHARACTERS: Character[] = charactersData as Character[];

export const QUESTIONS: Question[] = questionsData as Question[];

export const QUIZ_LEVELS: QuizLevel[] = quizLevelsData as QuizLevel[];

export const SITUATIONS: Situation[] = situationsData as Situation[];

export const CHARACTER_QUIZ_QUESTIONS: CharacterQuizQuestion[] = characterQuizData as CharacterQuizQuestion[];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'FIRST_STEPS', icon: 'school', color: 'blue-500', requirement: (s) => Object.values(s.quizLevels).some(l => l.completed) },
  { id: 'MASTER_SCHOLAR', icon: 'auto_stories', color: 'primary', requirement: (s) => Object.values(s.quizLevels).filter(l => l.completed).length >= 4 },
  { id: 'CASANOVA', icon: 'favorite', color: 'pink-500', requirement: (s) => s.bkmHistory.besado >= 10 },
  { id: 'STABLE_LIFE', icon: 'ring_volume', color: 'blue-400', requirement: (s) => s.bkmHistory.casado >= 10 },
  { id: 'HAWKINS_PROTECTOR', icon: 'security', color: 'primary', requirement: (s) => s.bkmHistory.matado >= 10 },
  { id: 'MIND_SYNC', icon: 'psychology', color: 'purple-500', requirement: (s) => s.wyrHistory.matches >= 20 },
  { id: 'LEGENDARY_HERO', icon: 'military_tech', color: 'yellow-500', requirement: (s) => s.globalScore >= 10000 },
  { id: 'SURVIVOR', icon: 'bolt', color: 'green-500', requirement: (s) => s.globalScore >= 5000 },
];

