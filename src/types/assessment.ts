export type CategoryName =
  | 'JavaScript'
  | 'React'
  | 'HTML'
  | 'CSS'
  | 'Node.js'
  | 'MongoDB'
  | 'SQL'
  | 'Python'
  | 'Java'
  | 'System Design'
  | 'Data Structures'
  | 'Algorithms'
  | 'Cloud'
  | 'Cyber Security'
  | 'AI';

export type DifficultyLevel = 'Easy' | 'Intermediate' | 'Advanced' | 'Expert';

export type QuestionType =
  | 'Multiple Choice'
  | 'Code Understanding'
  | 'Debugging'
  | 'Problem Solving'
  | 'Scenario Based'
  | 'Behavioral'
  | 'Technical Concepts'
  | 'Architecture Questions'
  | 'System Design Fundamentals';

export interface Question {
  id: string;
  question: string;
  codeSnippet?: string;
  options: string[];
  answer: string;
  category: CategoryName;
  difficulty: DifficultyLevel;
  type: QuestionType;
  companyInspired: string;
  explanation: string;
  timeLimit: number;
  learningResource: string;
}

export type DomainGroup =
  | 'Frontend'
  | 'Backend'
  | 'DSA'
  | 'Systems & Cloud'
  | 'AI & Security';

export interface AssessmentTrack {
  id: string;
  name: string;
  subtitle: string;
  categories: CategoryName[];
  defaultDifficulty: DifficultyLevel | 'Mixed';
  estimatedDurationMins: number;
  skillsTested: string[];
  successRate: number;
  domainGroup: DomainGroup;
}

export interface MockInterviewConfig {
  id: string;
  durationMins: 30 | 60 | 90;
  title: string;
  description: string;
  questionCount: number;
  categories: CategoryName[];
  companyBenchmark: string;
}

export type PerformanceLevel =
  | 'Interview Ready Elite'
  | 'Strong Candidate'
  | 'Job Ready'
  | 'Developing Skills'
  | 'Needs Practice';

export interface QuestionRecord {
  questionId: string;
  questionText: string;
  codeSnippet?: string;
  options: string[];
  selectedAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
  isSkipped: boolean;
  isBookmarked: boolean;
  isFavorite?: boolean;
  category: CategoryName;
  difficulty: DifficultyLevel;
  type: QuestionType;
  companyInspired: string;
  explanation: string;
  learningResource: string;
  timeSpentSeconds: number;
}

export interface CategoryStats {
  correct: number;
  total: number;
  avgTime: number;
}

export interface ReadinessBreakdown {
  frontend: number;
  backend: number;
  dsa: number;
  systemAndCloud: number;
  overall: number;
}

export interface FeedbackReport {
  strengths: string[];
  areasToImprove: string[];
  recommendedPath: string[];
  summaryNote: string;
}

export interface AssessmentResult {
  id: string;
  userId?: string;
  candidateName: string;
  trackId: string;
  trackName: string;
  difficultyFilter: DifficultyLevel | 'All';
  isMockInterview: boolean;
  mockDurationMins?: number;
  completedAt: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  skippedQuestions: number;
  scorePercentage: number;
  readinessScore: number;
  performanceLevel: PerformanceLevel;
  timeConsumedSeconds: number;
  avgResponseTimeSeconds: number;
  xpEarned?: number;
  coinsEarned?: number;
  questionRecords: QuestionRecord[];
  categoryBreakdown: Record<string, CategoryStats>;
}

// ================= AUTHENTICATION =================

export type UserRole = 'Student' | 'Developer' | 'Professional' | 'Recruiter';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  username: string;
  passwordHash: string;
  salt: string;
  photoDataUrl?: string;
  organization: string;
  role: UserRole;
  createdAt: string;
}

// ================= GAMIFICATION & CERTIFICATES =================

export interface LevelDefinition {
  level: number;
  title: string;
  minXp: number;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
}

export type AchievementTier = 'Bronze Tier' | 'Silver Tier' | 'Gold Tier' | 'Platinum Tier' | 'Diamond Tier' | 'Legendary';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  criteriaLabel: string;
  tier: AchievementTier;
  xpBonus: number;
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: string;
}

export interface UnlockedBadge {
  id: string;
  unlockedAt: string;
}

export type CertificateCategory =
  | 'Assessment Completion'
  | 'Track Completion'
  | 'Skill Certification'
  | 'Achievement Certificates';

export interface IssuedCertificate {
  id: string;
  userId: string;
  ownerName: string;
  title: string;
  certificateType: CertificateCategory;
  assessmentName: string;
  completionScore: number;
  skillLevel: PerformanceLevel | string;
  issueDate: string;
  status: 'Verified';
}

export interface CareerPathStep {
  trackId: string;
  label: string;
  minScore: number;
}

export interface CareerPath {
  id: string;
  title: string;
  companyInspired: string;
  description: string;
  steps: CareerPathStep[];
  unlocks: {
    assessments: string[];
    badgeId: string;
    badgeTitle: string;
    achievementTitle: string;
    certificateTitle: string;
  };
}

export interface DraftAssessment {
  trackId: string;
  trackName: string;
  difficultyFilter: DifficultyLevel | 'All';
  isMockInterview: boolean;
  mockDurationMins?: number;
  questions: Question[];
  totalSecondsAllocated: number;
  secondsRemaining: number;
  currentIndex: number;
  answers: Record<string, string>;
  skippedIds: string[];
  bookmarkedIds: string[];
  favoriteIds: string[];
  questionTimes: Record<string, number>;
  updatedAt: string;
}

export interface UserProgressState {
  xp: number;
  coins: number;
  currentStreak: number;
  longestStreak: number;
  lastLoginDate: string | null;
  lastDailyClaimDate: string | null;
  dailyClaimDay: number; // 0..7
  questionsSolvedTotal: number;
  questionsCorrectTotal: number;
  results: AssessmentResult[];
  badges: UnlockedBadge[];
  achievements: UnlockedAchievement[];
  certificates: IssuedCertificate[];
  completedPathIds: string[];
  bookmarkedQuestionIds: string[];
  favoriteQuestionIds: string[];
  draftAssessment: DraftAssessment | null;
}

export interface RewardBreakdown {
  questionXp: number;
  completionBonusXp: number;
  perfectBonusXp: number;
  streakBonusXp: number;
  totalXpEarned: number;
  coinsEarned: number;
  previousLevel: LevelDefinition;
  newLevel: LevelDefinition;
  leveledUp: boolean;
  newlyUnlockedBadges: BadgeDefinition[];
  newlyUnlockedAchievements: AchievementDefinition[];
  newlyIssuedCertificates: IssuedCertificate[];
  completedPaths: CareerPath[];
}

export type AppView =
  | 'landing'
  | 'auth'
  | 'profile'
  | 'tracks'
  | 'paths'
  | 'instructions'
  | 'assessment'
  | 'results'
  | 'review'
  | 'analytics'
  | 'leaderboard'
  | 'trophy-room'
  | 'verify-certificate'
  | 'mock-interview';
