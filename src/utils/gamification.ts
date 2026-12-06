import {
  ACHIEVEMENT_CATALOG,
  BADGE_CATALOG,
  DAILY_REWARD_SCHEDULE,
  LEVELS,
  MASTER_CERTIFICATE_RULES,
} from '../data/gamificationData';
import { CAREER_PATHS } from '../data/paths';
import {
  AchievementDefinition,
  AssessmentResult,
  BadgeDefinition,
  CareerPath,
  DifficultyLevel,
  IssuedCertificate,
  LevelDefinition,
  RewardBreakdown,
  UserProgressState,
} from '../types/assessment';
import { computeReadinessBreakdown } from './scoring';

const QUESTION_XP_MAP: Record<DifficultyLevel, number> = {
  Easy: 10,
  Intermediate: 25,
  Advanced: 50,
  Expert: 100,
};

export function getLevelForXp(xp: number): LevelDefinition {
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (xp >= lvl.minXp) current = lvl;
  }
  return current;
}

export function getNextLevelProgress(xp: number): {
  current: LevelDefinition;
  next: LevelDefinition | null;
  percentToNext: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
} {
  const current = getLevelForXp(xp);
  const next = LEVELS.find((l) => l.level === current.level + 1) || null;
  if (!next) {
    return {
      current,
      next: null,
      percentToNext: 100,
      xpIntoLevel: xp - current.minXp,
      xpNeededForNext: 0,
    };
  }
  const span = next.minXp - current.minXp;
  const into = Math.max(0, xp - current.minXp);
  return {
    current,
    next,
    percentToNext: Math.min(100, Math.round((into / span) * 100)),
    xpIntoLevel: into,
    xpNeededForNext: Math.max(0, next.minXp - xp),
  };
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isYesterday(prevKey: string | null, todayKey: string): boolean {
  if (!prevKey) return false;
  const prev = new Date(`${prevKey}T00:00:00`);
  const today = new Date(`${todayKey}T00:00:00`);
  const diffDays = Math.round((today.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays === 1;
}

export function canClaimDailyReward(progress: UserProgressState): boolean {
  const todayKey = getLocalDateKey();
  return progress.lastDailyClaimDate !== todayKey;
}

export function applyDailyLoginReward(progress: UserProgressState): {
  updatedProgress: UserProgressState;
  claimedDay: number;
  xpAwarded: number;
  coinsAwarded: number;
  streakMilestoneXp: number;
  newlyUnlockedAchievements: AchievementDefinition[];
} {
  const todayKey = getLocalDateKey();
  if (progress.lastDailyClaimDate === todayKey) {
    return {
      updatedProgress: progress,
      claimedDay: progress.dailyClaimDay,
      xpAwarded: 0,
      coinsAwarded: 0,
      streakMilestoneXp: 0,
      newlyUnlockedAchievements: [],
    };
  }

  const continued = isYesterday(progress.lastDailyClaimDate, todayKey);
  const newStreak = continued ? progress.currentStreak + 1 : 1;
  const nextDayIndex = continued ? (progress.dailyClaimDay % 7) + 1 : 1;
  const scheduleItem =
    DAILY_REWARD_SCHEDULE.find((d) => d.day === nextDayIndex) || DAILY_REWARD_SCHEDULE[0];

  let streakMilestoneXp = 0;
  const existingAchIds = new Set(progress.achievements.map((a) => a.id));
  const newAch: AchievementDefinition[] = [];
  const nowIso = new Date().toISOString();

  const unlockAch = (id: string, cond: boolean) => {
    if (cond && !existingAchIds.has(id)) {
      const def = ACHIEVEMENT_CATALOG.find((a) => a.id === id);
      if (def) {
        existingAchIds.add(id);
        newAch.push(def);
        streakMilestoneXp += def.xpBonus;
      }
    }
  };

  unlockAch('streak-7', newStreak >= 7);
  unlockAch('streak-30', newStreak >= 30);
  unlockAch('streak-100', newStreak >= 100);

  const totalXpAdd = scheduleItem.xp + streakMilestoneXp;
  const updatedProgress: UserProgressState = {
    ...progress,
    xp: progress.xp + totalXpAdd,
    coins: progress.coins + scheduleItem.coins,
    currentStreak: newStreak,
    longestStreak: Math.max(progress.longestStreak, newStreak),
    lastLoginDate: todayKey,
    lastDailyClaimDate: todayKey,
    dailyClaimDay: nextDayIndex,
    achievements: [
      ...progress.achievements,
      ...newAch.map((a) => ({ id: a.id, unlockedAt: nowIso })),
    ],
  };

  return {
    updatedProgress,
    claimedDay: nextDayIndex,
    xpAwarded: scheduleItem.xp,
    coinsAwarded: scheduleItem.coins,
    streakMilestoneXp,
    newlyUnlockedAchievements: newAch,
  };
}

export function generateCertificateCode(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CERT-${year}-${suffix}`;
}

export function processAssessmentCompletion(params: {
  userId: string;
  ownerName: string;
  progress: UserProgressState;
  result: AssessmentResult;
  isTopLeaderboardUser: boolean;
}): {
  updatedProgress: UserProgressState;
  enrichedResult: AssessmentResult;
  reward: RewardBreakdown;
} {
  const { userId, ownerName, progress, result, isTopLeaderboardUser } = params;
  const nowIso = new Date().toISOString();
  const previousLevel = getLevelForXp(progress.xp);

  // 1. Question XP + Bonuses
  let questionXp = 0;
  for (const rec of result.questionRecords) {
    if (rec.isCorrect) {
      questionXp += QUESTION_XP_MAP[rec.difficulty] || 10;
    }
  }
  const completionBonusXp = 250;
  const perfectBonusXp = result.scorePercentage === 100 ? 500 : 0;

  const updatedResults = [result, ...progress.results];
  const updatedQuestionsSolved = progress.questionsSolvedTotal + result.totalQuestions;
  const updatedQuestionsCorrect = progress.questionsCorrectTotal + result.correctAnswers;

  const readiness = computeReadinessBreakdown(updatedResults);

  // 2. Evaluate Badges
  const existingBadgeIds = new Set(progress.badges.map((b) => b.id));
  const newlyUnlockedBadges: BadgeDefinition[] = [];
  const grantBadge = (id: string, condition: boolean) => {
    if (condition && !existingBadgeIds.has(id)) {
      const def = BADGE_CATALOG.find((b) => b.id === id);
      if (def) {
        existingBadgeIds.add(id);
        newlyUnlockedBadges.push(def);
      }
    }
  };

  grantBadge('first-login', true);
  grantBadge('first-assessment', updatedResults.length >= 1);
  grantBadge('first-perfect-score', result.scorePercentage === 100);
  grantBadge(
    'javascript-master',
    result.trackId === 'javascript-mastery' && result.scorePercentage >= 70
  );
  grantBadge(
    'react-expert',
    result.trackId === 'react-development' && result.scorePercentage >= 70
  );
  grantBadge(
    'sql-specialist',
    result.trackId === 'database-engineering' && result.scorePercentage >= 70
  );
  grantBadge('frontend-hero', readiness.frontend >= 90);
  grantBadge('backend-hero', readiness.backend >= 90);
  grantBadge(
    'cloud-engineer',
    result.trackId === 'cloud-computing' && result.scorePercentage >= 60
  );
  grantBadge(
    'ai-explorer',
    (result.trackId === 'ai-engineering' || result.trackId === 'machine-learning') &&
      result.scorePercentage >= 60
  );
  grantBadge('solved-100', updatedQuestionsSolved >= 100);
  grantBadge('solved-500', updatedQuestionsSolved >= 500);
  grantBadge('solved-1000', updatedQuestionsSolved >= 1000);

  // 3. Evaluate Career Paths
  const existingCompletedPathIds = new Set(progress.completedPathIds);
  const completedPaths: CareerPath[] = [];
  for (const path of CAREER_PATHS) {
    const allStepsMet = path.steps.every((step) =>
      updatedResults.some(
        (r) => r.trackId === step.trackId && r.scorePercentage >= step.minScore
      )
    );
    if (allStepsMet && !existingCompletedPathIds.has(path.id)) {
      existingCompletedPathIds.add(path.id);
      completedPaths.push(path);
      grantBadge(path.unlocks.badgeId, true);
    }
  }

  // 4. Evaluate Achievements & Tiered XP
  const preliminaryXp = progress.xp + questionXp + completionBonusXp + perfectBonusXp;
  const existingAchIds = new Set(progress.achievements.map((a) => a.id));
  const newlyUnlockedAchievements: AchievementDefinition[] = [];
  let achievementBonusXp = 0;

  const grantAch = (id: string, condition: boolean) => {
    if (condition && !existingAchIds.has(id)) {
      const def = ACHIEVEMENT_CATALOG.find((a) => a.id === id);
      if (def) {
        existingAchIds.add(id);
        newlyUnlockedAchievements.push(def);
        achievementBonusXp += def.xpBonus;
      }
    }
  };

  grantAch('tier-bronze', preliminaryXp >= 500);
  grantAch('tier-silver', preliminaryXp >= 1500);
  grantAch('tier-gold', preliminaryXp >= 3500);
  grantAch('tier-platinum', preliminaryXp >= 7000);
  grantAch('tier-diamond', preliminaryXp >= 12000);

  grantAch('job-ready', result.scorePercentage >= 70);
  grantAch('interview-ready', readiness.overall >= 85 || result.readinessScore >= 85);
  grantAch('top-performer', result.scorePercentage >= 95);
  grantAch('leaderboard-1', isTopLeaderboardUser);

  const totalXpEarned = questionXp + completionBonusXp + perfectBonusXp + achievementBonusXp;
  const finalXp = progress.xp + totalXpEarned;
  const coinsEarned = Math.max(15, Math.round(totalXpEarned / 10));
  const newLevel = getLevelForXp(finalXp);

  // 5. Issue Certificates (Assessment + Track/Master Certifications)
  const newlyIssuedCertificates: IssuedCertificate[] = [];
  const existingCertTitles = new Set(progress.certificates.map((c) => c.title));

  // Always issue an Assessment Completion certificate for completed assessments >= 50% (or any completed assessment!)
  const completionCert: IssuedCertificate = {
    id: result.id,
    userId,
    ownerName,
    title: `${result.trackName} Assessment`,
    certificateType: result.isMockInterview ? 'Track Completion' : 'Assessment Completion',
    assessmentName: result.trackName,
    completionScore: result.scorePercentage,
    skillLevel: result.performanceLevel,
    issueDate: nowIso,
    status: 'Verified',
  };
  newlyIssuedCertificates.push(completionCert);

  // Check 8 Master Certificates
  for (const rule of MASTER_CERTIFICATE_RULES) {
    if (existingCertTitles.has(rule.title)) continue;
    let qualified = false;
    if (rule.requiresReadinessScore) {
      qualified = readiness.overall >= rule.requiresReadinessScore;
    } else {
      qualified = rule.requiredTrackIds.every((tid) =>
        updatedResults.some((r) => r.trackId === tid && r.scorePercentage >= rule.minScore)
      );
    }
    if (qualified) {
      existingCertTitles.add(rule.title);
      newlyIssuedCertificates.push({
        id: generateCertificateCode(),
        userId,
        ownerName,
        title: rule.title,
        certificateType: 'Skill Certification',
        assessmentName: rule.title,
        completionScore: Math.max(result.scorePercentage, readiness.overall),
        skillLevel: result.performanceLevel,
        issueDate: nowIso,
        status: 'Verified',
      });
    }
  }

  // Path completion certificates
  for (const path of completedPaths) {
    if (!existingCertTitles.has(path.unlocks.certificateTitle)) {
      existingCertTitles.add(path.unlocks.certificateTitle);
      newlyIssuedCertificates.push({
        id: generateCertificateCode(),
        userId,
        ownerName,
        title: path.unlocks.certificateTitle,
        certificateType: 'Achievement Certificates',
        assessmentName: path.title,
        completionScore: result.scorePercentage,
        skillLevel: 'Path Certified',
        issueDate: nowIso,
        status: 'Verified',
      });
    }
  }

  const enrichedResult: AssessmentResult = {
    ...result,
    userId,
    xpEarned: totalXpEarned,
    coinsEarned,
  };
  updatedResults[0] = enrichedResult;

  // Merge bookmarked / favorite question IDs
  const bookmarkedSet = new Set(progress.bookmarkedQuestionIds);
  const favoriteSet = new Set(progress.favoriteQuestionIds);
  for (const rec of result.questionRecords) {
    if (rec.isBookmarked) bookmarkedSet.add(rec.questionId);
    if (rec.isFavorite) favoriteSet.add(rec.questionId);
  }

  const updatedProgress: UserProgressState = {
    ...progress,
    xp: finalXp,
    coins: progress.coins + coinsEarned,
    questionsSolvedTotal: updatedQuestionsSolved,
    questionsCorrectTotal: updatedQuestionsCorrect,
    results: updatedResults,
    badges: [
      ...progress.badges,
      ...newlyUnlockedBadges.map((b) => ({ id: b.id, unlockedAt: nowIso })),
    ],
    achievements: [
      ...progress.achievements,
      ...newlyUnlockedAchievements.map((a) => ({ id: a.id, unlockedAt: nowIso })),
    ],
    certificates: [...newlyIssuedCertificates, ...progress.certificates],
    completedPathIds: Array.from(existingCompletedPathIds),
    bookmarkedQuestionIds: Array.from(bookmarkedSet),
    favoriteQuestionIds: Array.from(favoriteSet),
    draftAssessment: null,
  };

  return {
    updatedProgress,
    enrichedResult,
    reward: {
      questionXp,
      completionBonusXp,
      perfectBonusXp,
      streakBonusXp: achievementBonusXp,
      totalXpEarned,
      coinsEarned,
      previousLevel,
      newLevel,
      leveledUp: newLevel.level > previousLevel.level,
      newlyUnlockedBadges,
      newlyUnlockedAchievements,
      newlyIssuedCertificates,
      completedPaths,
    },
  };
}
