import { CategoryName, DifficultyLevel, Question } from '../types/assessment';
import { FRONTEND_QUESTIONS } from './questionsFrontend';
import { BACKEND_DATA_QUESTIONS } from './questionsBackendData';
import { SYSTEMS_AI_QUESTIONS } from './questionsSystemsAi';

export const QUESTION_BANK: Question[] = [
  ...FRONTEND_QUESTIONS,
  ...BACKEND_DATA_QUESTIONS,
  ...SYSTEMS_AI_QUESTIONS,
];

export const ALL_CATEGORIES: CategoryName[] = [
  'JavaScript',
  'React',
  'HTML',
  'CSS',
  'Node.js',
  'MongoDB',
  'SQL',
  'Python',
  'Java',
  'System Design',
  'Data Structures',
  'Algorithms',
  'Cloud',
  'Cyber Security',
  'AI',
];

export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  'Easy',
  'Intermediate',
  'Advanced',
  'Expert',
];

export function getQuestionsForTrack(
  categories: CategoryName[],
  difficulty: DifficultyLevel | 'All',
  limit?: number
): Question[] {
  const matching = QUESTION_BANK.filter((q) => {
    const inCat = categories.includes(q.category);
    const inDiff = difficulty === 'All' || q.difficulty === difficulty;
    return inCat && inDiff;
  });

  // If filtering by a strict difficulty leaves too few questions for a multi-category track,
  // pad gracefully from adjacent difficulties in the same categories so every track stays rich.
  let pool = [...matching];
  if (difficulty !== 'All' && pool.length < 6) {
    const fallback = QUESTION_BANK.filter(
      (q) => categories.includes(q.category) && q.difficulty !== difficulty
    );
    pool = [...pool, ...fallback];
  }

  // Deterministic-feeling balanced shuffle
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return limit ? shuffled.slice(0, Math.min(limit, shuffled.length)) : shuffled;
}

export function getQuestionCountForTrack(categories: CategoryName[]): number {
  return QUESTION_BANK.filter((q) => categories.includes(q.category)).length;
}
