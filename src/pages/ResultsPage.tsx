import { Award, BarChart3, CheckCircle2, Eye, FileBadge2, RotateCcw, Share2 } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/tracks';
import { ReadinessGauge } from '../components/ReadinessGauge';
import { SharePayload } from '../components/SocialShareModal';
import { AppView, AssessmentResult } from '../types/assessment';
import {
  computeReadinessBreakdown,
  formatDuration,
  generateFeedbackReport,
} from '../utils/scoring';

interface ResultsPageProps {
  result: AssessmentResult;
  allResults: AssessmentResult[];
  newlyUnlockedIds: string[];
  onReviewQuestions: () => void;
  onOpenCertificate: () => void;
  onShareScore: (payload: SharePayload) => void;
  onNavigate: (view: AppView) => void;
}

export function ResultsPage({
  result,
  allResults,
  newlyUnlockedIds,
  onReviewQuestions,
  onOpenCertificate,
  onShareScore,
  onNavigate,
}: ResultsPageProps) {
  const readiness = computeReadinessBreakdown([result]);
  const portfolioReadiness = computeReadinessBreakdown(allResults.length > 0 ? allResults : [result]);
  const feedback = generateFeedbackReport(result);

  const unlockedDefs = ACHIEVEMENTS.filter((a) => newlyUnlockedIds.includes(a.id));

  const ratingColor =
    result.scorePercentage >= 85
      ? 'text-[#22C55E]'
      : result.scorePercentage >= 70
      ? 'text-[#00E5FF]'
      : result.scorePercentage >= 55
      ? 'text-[#FBBF24]'
      : 'text-[#EF4444]';

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      {unlockedDefs.length > 0 && (
        <div className="mb-6 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <Award className="h-5 w-5 text-[#22C55E] shrink-0" aria-hidden="true" />
            <div className="text-sm">
              <span className="font-semibold text-slate-900 dark:text-white">
                Achievement Unlocked:{' '}
              </span>
              <span className="text-slate-700 dark:text-slate-200">
                {unlockedDefs.map((a) => a.title).join(' · ')}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#111827]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-[#A3AEC2]">
              Assessment ID {result.id} · {result.candidateName} · {result.difficultyFilter} Tier
              {result.xpEarned ? ` · +${result.xpEarned} XP · +${result.coinsEarned || 0} Coins` : ''}
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {result.trackName} — Evaluation Summary
            </h1>
            <p className={`mt-2 font-display text-lg font-semibold ${ratingColor}`}>
              Readiness Rating: {result.performanceLevel}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onReviewQuestions}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100 dark:border-white/15 dark:bg-[#182134] dark:text-white dark:hover:bg-[#1E293B]"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>Review Answers</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onShareScore({
                  kind: 'Score',
                  title: result.trackName,
                  subtitle: `Completed ${result.totalQuestions} technical items (${result.difficultyFilter} tier)`,
                  metricLabel: 'Score & Readiness',
                  metricValue: `${result.scorePercentage}% · ${result.performanceLevel}`,
                  ownerName: result.candidateName,
                  verificationId: result.id,
                })
              }
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100 dark:border-white/15 dark:bg-[#182134] dark:text-white dark:hover:bg-[#1E293B]"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>Share Score</span>
            </button>
            <button
              type="button"
              onClick={onOpenCertificate}
              className="inline-flex items-center gap-2 rounded-lg bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
            >
              <FileBadge2 className="h-4 w-4" aria-hidden="true" />
              <span>Certificate & PDF</span>
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3 lg:grid-cols-6 dark:border-white/10">
          <div>
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Score Percentage</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {result.scorePercentage}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Total Questions</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {result.totalQuestions}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Correct Answers</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#22C55E]">
              {result.correctAnswers}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Incorrect Answers</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#EF4444]">
              {result.incorrectAnswers}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Skipped Questions</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#FBBF24]">
              {result.skippedQuestions}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Time Consumed</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {formatDuration(result.timeConsumedSeconds)}
            </p>
          </div>
        </div>
      </div>

      <section className="mt-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Interview Readiness Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">
              Weighted domain scores combining current attempt and cumulative assessment profile.
            </p>
          </div>
          <p className="font-mono text-xs tabular-nums text-[#7C3AED] dark:text-[#00E5FF]">
            Portfolio Overall Readiness: {portfolioReadiness.overall}%
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <ReadinessGauge label="Overall Readiness" value={readiness.overall} accentColor="#7C3AED" />
          <ReadinessGauge label="Frontend Readiness" value={portfolioReadiness.frontend} accentColor="#00E5FF" />
          <ReadinessGauge label="Backend Readiness" value={portfolioReadiness.backend} accentColor="#22C55E" />
          <ReadinessGauge label="DSA Readiness" value={portfolioReadiness.dsa} accentColor="#FBBF24" />
          <ReadinessGauge label="Systems & Cloud" value={portfolioReadiness.systemAndCloud} accentColor="#8B5CF6" />
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#111827]">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Interview Feedback Engine
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-[#A3AEC2]">{feedback.summaryNote}</p>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-[#182134]">
            <h3 className="text-xs font-semibold tracking-wide text-[#22C55E]">Strengths</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-800 dark:text-slate-200">
              {feedback.strengths.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-[#22C55E] shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-[#182134]">
            <h3 className="text-xs font-semibold tracking-wide text-[#FBBF24]">
              Areas To Improve
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-800 dark:text-slate-200">
              {feedback.areasToImprove.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-[#182134]">
            <h3 className="text-xs font-semibold tracking-wide text-[#7C3AED] dark:text-[#00E5FF]">
              Recommended Learning Path
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-800 dark:text-slate-200">
              {feedback.recommendedPath.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-white/10">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Open Full Analytics</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('trophy-room')}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
            >
              View Trophy Room
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('tracks')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Attempt Another Track</span>
          </button>
        </div>
      </section>
    </div>
  );
}
