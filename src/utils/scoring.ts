import {
  AssessmentResult,
  CategoryName,
  CategoryStats,
  DifficultyLevel,
  FeedbackReport,
  PerformanceLevel,
  Question,
  QuestionRecord,
  ReadinessBreakdown,
  UnlockedAchievement,
} from '../types/assessment';

const DIFFICULTY_WEIGHTS: Record<DifficultyLevel, number> = {
  Easy: 1.0,
  Intermediate: 1.25,
  Advanced: 1.5,
  Expert: 1.75,
};

export function getPerformanceLevel(scorePercentage: number): PerformanceLevel {
  if (scorePercentage >= 95) return 'Interview Ready Elite';
  if (scorePercentage >= 85) return 'Strong Candidate';
  if (scorePercentage >= 70) return 'Job Ready';
  if (scorePercentage >= 55) return 'Developing Skills';
  return 'Needs Practice';
}

export function generateAssessmentId(): string {
  const year = new Date().getFullYear();
  const code = Math.random().toString(36).substring(2, 6).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `TH-${year}-${code}${num}`;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) {
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function computeAssessmentResult(params: {
  candidateName: string;
  trackId: string;
  trackName: string;
  difficultyFilter: DifficultyLevel | 'All';
  isMockInterview: boolean;
  mockDurationMins?: number;
  questions: Question[];
  answers: Record<string, string>;
  skippedIds: Set<string>;
  bookmarkedIds: Set<string>;
  questionTimes: Record<string, number>;
  totalTimeConsumedSeconds: number;
}): AssessmentResult {
  const {
    candidateName,
    trackId,
    trackName,
    difficultyFilter,
    isMockInterview,
    mockDurationMins,
    questions,
    answers,
    skippedIds,
    bookmarkedIds,
    questionTimes,
    totalTimeConsumedSeconds,
  } = params;

  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let skippedQuestions = 0;
  let earnedWeight = 0;
  let maxWeight = 0;

  const categoryBreakdown: Record<string, CategoryStats> = {};
  const catTimeTotals: Record<string, number> = {};

  const questionRecords: QuestionRecord[] = questions.map((q) => {
    const selectedAnswer = answers[q.id] ?? null;
    const isSkipped = selectedAnswer === null || skippedIds.has(q.id);
    const isCorrect = !isSkipped && selectedAnswer === q.answer;
    const timeSpent = questionTimes[q.id] ?? 0;

    const weight = DIFFICULTY_WEIGHTS[q.difficulty];
    maxWeight += weight;

    if (isSkipped) {
      skippedQuestions += 1;
    } else if (isCorrect) {
      correctAnswers += 1;
      earnedWeight += weight;
    } else {
      incorrectAnswers += 1;
    }

    if (!categoryBreakdown[q.category]) {
      categoryBreakdown[q.category] = { correct: 0, total: 0, avgTime: 0 };
      catTimeTotals[q.category] = 0;
    }
    categoryBreakdown[q.category].total += 1;
    if (isCorrect) categoryBreakdown[q.category].correct += 1;
    catTimeTotals[q.category] += timeSpent;

    return {
      questionId: q.id,
      questionText: q.question,
      codeSnippet: q.codeSnippet,
      options: q.options,
      selectedAnswer,
      correctAnswer: q.answer,
      isCorrect,
      isSkipped,
      isBookmarked: bookmarkedIds.has(q.id),
      category: q.category,
      difficulty: q.difficulty,
      type: q.type,
      companyInspired: q.companyInspired,
      explanation: q.explanation,
      learningResource: q.learningResource,
      timeSpentSeconds: timeSpent,
    };
  });

  Object.keys(categoryBreakdown).forEach((cat) => {
    const total = categoryBreakdown[cat].total;
    categoryBreakdown[cat].avgTime = total > 0 ? Math.round(catTimeTotals[cat] / total) : 0;
  });

  const totalQuestions = questions.length;
  const scorePercentage =
    totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  const readinessScore =
    maxWeight > 0 ? Math.round((earnedWeight / maxWeight) * 100) : scorePercentage;

  const avgResponseTimeSeconds =
    totalQuestions > 0 ? Math.round(totalTimeConsumedSeconds / totalQuestions) : 0;

  return {
    id: generateAssessmentId(),
    candidateName: candidateName.trim() || 'Engineering Candidate',
    trackId,
    trackName,
    difficultyFilter,
    isMockInterview,
    mockDurationMins,
    completedAt: new Date().toISOString(),
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    skippedQuestions,
    scorePercentage,
    readinessScore,
    performanceLevel: getPerformanceLevel(scorePercentage),
    timeConsumedSeconds: totalTimeConsumedSeconds,
    avgResponseTimeSeconds,
    questionRecords,
    categoryBreakdown,
  };
}

const FRONTEND_CATS: CategoryName[] = ['JavaScript', 'React', 'HTML', 'CSS'];
const BACKEND_CATS: CategoryName[] = ['Node.js', 'SQL', 'MongoDB', 'Python', 'Java'];
const DSA_CATS: CategoryName[] = ['Data Structures', 'Algorithms'];
const SYSTEMS_CATS: CategoryName[] = ['System Design', 'Cloud', 'Cyber Security', 'AI'];

export function computeReadinessBreakdown(results: AssessmentResult[]): ReadinessBreakdown {
  if (results.length === 0) {
    return { frontend: 0, backend: 0, dsa: 0, systemAndCloud: 0, overall: 0 };
  }

  const domainTotals = {
    frontend: { earned: 0, total: 0 },
    backend: { earned: 0, total: 0 },
    dsa: { earned: 0, total: 0 },
    systemAndCloud: { earned: 0, total: 0 },
  };

  let overallWeightedSum = 0;

  results.forEach((res) => {
    overallWeightedSum += res.readinessScore;
    Object.entries(res.categoryBreakdown).forEach(([cat, stats]) => {
      const c = cat as CategoryName;
      if (FRONTEND_CATS.includes(c)) {
        domainTotals.frontend.earned += stats.correct;
        domainTotals.frontend.total += stats.total;
      } else if (BACKEND_CATS.includes(c)) {
        domainTotals.backend.earned += stats.correct;
        domainTotals.backend.total += stats.total;
      } else if (DSA_CATS.includes(c)) {
        domainTotals.dsa.earned += stats.correct;
        domainTotals.dsa.total += stats.total;
      } else if (SYSTEMS_CATS.includes(c)) {
        domainTotals.systemAndCloud.earned += stats.correct;
        domainTotals.systemAndCloud.total += stats.total;
      }
    });
  });

  const pct = (earned: number, total: number, fallback: number) =>
    total > 0 ? Math.round((earned / total) * 100) : fallback;

  const overall = Math.round(overallWeightedSum / results.length);
  const frontend = pct(domainTotals.frontend.earned, domainTotals.frontend.total, overall);
  const backend = pct(domainTotals.backend.earned, domainTotals.backend.total, overall);
  const dsa = pct(domainTotals.dsa.earned, domainTotals.dsa.total, overall);
  const systemAndCloud = pct(
    domainTotals.systemAndCloud.earned,
    domainTotals.systemAndCloud.total,
    overall
  );

  return { frontend, backend, dsa, systemAndCloud, overall };
}

export function generateFeedbackReport(result: AssessmentResult): FeedbackReport {
  const entries = Object.entries(result.categoryBreakdown).map(([cat, stats]) => ({
    cat,
    pct: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    total: stats.total,
    avgTime: stats.avgTime,
  }));

  const sortedDesc = [...entries].sort((a, b) => b.pct - a.pct);
  const strengths = sortedDesc
    .filter((e) => e.pct >= 70)
    .map((e) => `${e.cat} (${e.pct}%)`);

  const areasToImprove = sortedDesc
    .filter((e) => e.pct < 70)
    .reverse()
    .map((e) => `${e.cat} (${e.pct}%)`);

  const recommendedPath: string[] = [];

  const weakCategories = entries.filter((e) => e.pct < 70).map((e) => e.cat);
  if (weakCategories.includes('Data Structures') || weakCategories.includes('Algorithms')) {
    recommendedPath.push('Complete Data Structures & Algorithms Tracks at Intermediate Difficulty');
  }
  if (weakCategories.includes('SQL') || weakCategories.includes('MongoDB')) {
    recommendedPath.push('Practice Database Engineering & Query Indexing Scenarios');
  }
  if (weakCategories.includes('System Design') || weakCategories.includes('Cloud')) {
    recommendedPath.push('Attempt Advanced System Design & Cloud Architecture Assessments');
  }
  if (weakCategories.includes('React') || weakCategories.includes('JavaScript')) {
    recommendedPath.push('Review React Reconciliation, Closures & Event Loop Internals');
  }
  if (weakCategories.includes('Node.js') || weakCategories.includes('Python') || weakCategories.includes('Java')) {
    recommendedPath.push('Reinforce Backend Concurrency, Streams, and Error Handling Patterns');
  }
  if (weakCategories.includes('Cyber Security') || weakCategories.includes('AI')) {
    recommendedPath.push('Complete OWASP API Hardening & Applied AI Architecture Modules');
  }

  if (result.skippedQuestions > 0) {
    recommendedPath.push(
      `Improve pacing to eliminate ${result.skippedQuestions} skipped question${result.skippedQuestions > 1 ? 's' : ''}`
    );
  }

  if (recommendedPath.length === 0) {
    recommendedPath.push('Attempt the 60-Minute or 90-Minute Mock Hiring Gauntlet');
    recommendedPath.push('Challenge Expert-difficulty System Design & Algorithms Tracks');
  }

  const summaryNote =
    result.scorePercentage >= 85
      ? `Strong engineering command across ${result.trackName}. You demonstrated consistent accuracy with an average response pace of ${result.avgResponseTimeSeconds}s per question.`
      : result.scorePercentage >= 70
      ? `Solid job-ready baseline in ${result.trackName}. Targeted review of missed concepts will push your readiness above the 85% hiring bar.`
      : `Foundational gaps surfaced during ${result.trackName}. Focus on the highlighted domains and re-run a timed assessment after reviewing explanations.`;

  return {
    strengths: strengths.length > 0 ? strengths : ['Consistent Completion Discipline'],
    areasToImprove:
      areasToImprove.length > 0 ? areasToImprove : ['Expert Edge-Case Optimization'],
    recommendedPath: recommendedPath.slice(0, 4),
    summaryNote,
  };
}

export function evaluateAchievements(
  result: AssessmentResult,
  existing: UnlockedAchievement[]
): { updated: UnlockedAchievement[]; newlyUnlocked: string[] } {
  const existingIds = new Set(existing.map((a) => a.id));
  const newlyUnlocked: string[] = [];
  const now = new Date().toISOString();

  const tryUnlock = (id: string, condition: boolean) => {
    if (condition && !existingIds.has(id)) {
      existingIds.add(id);
      newlyUnlocked.push(id);
    }
  };

  tryUnlock('first-assessment', true);
  tryUnlock('perfect-score', result.scorePercentage === 100);
  tryUnlock(
    'javascript-master',
    (result.trackId === 'javascript-mastery' || result.trackId === 'frontend-engineering') &&
      result.scorePercentage >= 85
  );
  tryUnlock(
    'react-expert',
    result.trackId === 'react-development' && result.scorePercentage >= 85
  );
  tryUnlock(
    'sql-champion',
    (result.trackId === 'database-engineering' || result.trackId === 'backend-engineering') &&
      result.scorePercentage >= 85
  );
  tryUnlock('interview-ready', result.readinessScore >= 70);

  const updated: UnlockedAchievement[] = [
    ...existing,
    ...newlyUnlocked.map((id) => ({ id, unlockedAt: now })),
  ];

  return { updated, newlyUnlocked };
}
