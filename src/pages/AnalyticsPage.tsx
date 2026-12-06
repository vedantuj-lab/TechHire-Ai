import { useMemo } from 'react';
import { Award, BarChart3, Lock, CheckCircle2 } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/tracks';
import { PerformanceCharts } from '../charts/PerformanceCharts';
import { AppView, AssessmentResult, UnlockedAchievement } from '../types/assessment';
import { computeReadinessBreakdown } from '../utils/scoring';

interface AnalyticsPageProps {
  results: AssessmentResult[];
  achievements: UnlockedAchievement[];
  theme: 'dark' | 'light';
  onNavigate: (view: AppView) => void;
}

export function AnalyticsPage({
  results,
  achievements,
  theme,
  onNavigate,
}: AnalyticsPageProps) {
  const analytics = useMemo(() => {
    if (results.length === 0) return null;

    const catMap: Record<string, { correct: number; total: number; timeSum: number }> = {};
    let totalQuestions = 0;
    let totalCorrect = 0;
    let totalTime = 0;

    const trackCounts: Record<string, number> = {};

    results.forEach((res) => {
      totalQuestions += res.totalQuestions;
      totalCorrect += res.correctAnswers;
      totalTime += res.timeConsumedSeconds;
      trackCounts[res.trackName] = (trackCounts[res.trackName] || 0) + 1;

      Object.entries(res.categoryBreakdown).forEach(([cat, stats]) => {
        if (!catMap[cat]) catMap[cat] = { correct: 0, total: 0, timeSum: 0 };
        catMap[cat].correct += stats.correct;
        catMap[cat].total += stats.total;
        catMap[cat].timeSum += stats.avgTime * stats.total;
      });
    });

    const categoryStats = Object.entries(catMap)
      .map(([category, data]) => ({
        category,
        correct: data.correct,
        total: data.total,
        accuracy: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
        avgTime: data.total > 0 ? Math.round(data.timeSum / data.total) : 0,
      }))
      .sort((a, b) => b.accuracy - a.accuracy);

    const strongAreas = categoryStats.filter((c) => c.accuracy >= 75);
    const weakAreas = categoryStats.filter((c) => c.accuracy < 65);
    const preferredTopics = Object.entries(trackCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => name);

    const overallAccuracy =
      totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    const avgResponseTime =
      totalQuestions > 0 ? Math.round(totalTime / totalQuestions) : 0;
    const readiness = computeReadinessBreakdown(results);

    return {
      categoryStats,
      strongAreas,
      weakAreas,
      preferredTopics,
      overallAccuracy,
      avgResponseTime,
      readiness,
    };
  }, [results]);

  const unlockedMap = useMemo(() => {
    const map = new Map<string, string>();
    achievements.forEach((a) => map.set(a.id, a.unlockedAt));
    return map;
  }, [achievements]);

  if (!analytics) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-white/10 dark:bg-[#111827]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#7C3AED]/15 text-[#7C3AED] dark:text-[#00E5FF]">
            <BarChart3 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
            No Assessment Analytics Yet
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-[#A3AEC2]">
            Complete at least one technical assessment or mock interview to populate your accuracy
            trends, skill radar, response timing, and topic diagnostics.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('tracks')}
              className="rounded-lg bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
            >
              Browse Assessment Tracks
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mock-interview')}
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:text-white dark:hover:bg-[#182134]"
            >
              Try Mock Interview
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6 dark:border-white/10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Performance Analytics & Diagnostics
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-[#A3AEC2]">
          Aggregated across {results.length} completed assessment{results.length > 1 ? 's' : ''} ·
          Stored locally in browser persistence
        </p>
      </div>

      {/* Top KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111827]">
          <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Accuracy Rate</p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[#22C55E]">
            {analytics.overallAccuracy}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111827]">
          <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Overall Readiness</p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[#7C3AED] dark:text-[#00E5FF]">
            {analytics.readiness.overall}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111827]">
          <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Avg Response Time</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {analytics.avgResponseTime}s
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111827]">
          <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Preferred Topics</p>
          <p className="mt-1.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
            {analytics.preferredTopics.join(', ')}
          </p>
        </div>
      </div>

      {/* Chart.js Visualizations */}
      <div className="mt-8">
        <PerformanceCharts
          results={results}
          categoryStats={analytics.categoryStats}
          theme={theme}
        />
      </div>

      {/* Strong vs Weak Areas & Topic Breakdown Table */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111827]">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Strong Areas (75%+)
            </h2>
            {analytics.strongAreas.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-[#A3AEC2]">
                Score 75%+ in any category to highlight strengths here.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {analytics.strongAreas.map((c) => (
                  <li key={c.category} className="flex items-center justify-between">
                    <span className="text-slate-800 dark:text-slate-200">{c.category}</span>
                    <span className="font-mono font-semibold tabular-nums text-[#22C55E]">
                      {c.accuracy}%
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111827]">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Weak Areas (&lt;65%)
            </h2>
            {analytics.weakAreas.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-[#A3AEC2]">
                No critical weak areas detected across your completed runs.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {analytics.weakAreas.map((c) => (
                  <li key={c.category} className="flex items-center justify-between">
                    <span className="text-slate-800 dark:text-slate-200">{c.category}</span>
                    <span className="font-mono font-semibold tabular-nums text-[#EF4444]">
                      {c.accuracy}%
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-8 dark:border-white/10 dark:bg-[#111827]">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Topic Breakdown
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-white/10 dark:text-[#A3AEC2]">
                  <th className="py-2.5 pr-4 font-medium">Category</th>
                  <th className="px-4 py-2.5 text-right font-medium">Correct</th>
                  <th className="px-4 py-2.5 text-right font-medium">Questions</th>
                  <th className="px-4 py-2.5 text-right font-medium">Avg Time</th>
                  <th className="pl-4 py-2.5 text-right font-medium">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {analytics.categoryStats.map((row) => (
                  <tr key={row.category} className="hover:bg-slate-50 dark:hover:bg-[#182134]/50">
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                      {row.category}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.correct}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.total}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.avgTime}s
                    </td>
                    <td className="pl-4 py-3 text-right font-mono font-semibold tabular-nums text-[#7C3AED] dark:text-[#00E5FF]">
                      {row.accuracy}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Achievements Showcase */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-[#7C3AED] dark:text-[#00E5FF]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Engineering Milestones & Achievements
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlockedAt = unlockedMap.get(ach.id);
            const isUnlocked = Boolean(unlockedAt);
            return (
              <div
                key={ach.id}
                className={`rounded-lg border p-4 ${
                  isUnlocked
                    ? 'border-[#22C55E]/40 bg-[#22C55E]/5'
                    : 'border-slate-200 bg-slate-50/70 opacity-75 dark:border-white/10 dark:bg-[#182134]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {ach.title}
                  </h3>
                  {isUnlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#22C55E]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-[#A3AEC2]">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Locked
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#A3AEC2]">
                  {ach.description}
                </p>
                <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-[#A3AEC2]">
                  Criteria: {ach.criteriaLabel}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
