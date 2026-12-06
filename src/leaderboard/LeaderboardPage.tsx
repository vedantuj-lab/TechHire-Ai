import { useMemo, useState } from 'react';
import { FileBadge2, Search, Trash2, Trophy } from 'lucide-react';
import { UserAvatar } from '../components/UserAvatar';
import { AppView, AssessmentResult } from '../types/assessment';
import { loadAllUsers } from '../utils/auth';
import { getLevelForXp } from '../utils/gamification';
import { formatDuration } from '../utils/scoring';
import { loadAllResultsAcrossUsers, loadUserProgress } from '../utils/storage';

interface LeaderboardPageProps {
  currentUserResults: AssessmentResult[];
  currentUserId: string;
  onInspectResult: (result: AssessmentResult) => void;
  onOpenCertificate: (result: AssessmentResult) => void;
  onResetHistory: () => void;
  onNavigate: (view: AppView) => void;
}

type RankScope = 'global' | 'weekly' | 'monthly' | 'all-time';

export function LeaderboardPage({
  currentUserResults,
  currentUserId,
  onInspectResult,
  onOpenCertificate,
  onResetHistory,
  onNavigate,
}: LeaderboardPageProps) {
  const [scope, setScope] = useState<RankScope>('global');
  const [searchName, setSearchName] = useState('');
  const [trackFilter, setTrackFilter] = useState('All');

  const allLocalResults = useMemo(() => {
    const merged = loadAllResultsAcrossUsers();
    return merged.length > 0 ? merged : currentUserResults;
  }, [currentUserResults]);

  // Candidate XP & Gamification Rankings across local registered accounts (+ guest if active)
  const candidateRankings = useMemo(() => {
    const now = Date.now();
    const cutoffMs =
      scope === 'weekly'
        ? 7 * 24 * 60 * 60 * 1000
        : scope === 'monthly'
        ? 30 * 24 * 60 * 60 * 1000
        : Infinity;

    const users = loadAllUsers();
    const entries: {
      id: string;
      name: string;
      photoDataUrl?: string;
      role: string;
      xp: number;
      level: number;
      title: string;
      badgesCount: number;
      achievementsCount: number;
      bestScore: number;
      questionsSolved: number;
    }[] = [];

    for (const u of users) {
      const prog = loadUserProgress(u.id, true);
      const scopedResults = prog.results.filter(
        (r) => cutoffMs === Infinity || now - new Date(r.completedAt).getTime() <= cutoffMs
      );
      const scopedXp =
        scope === 'global' || scope === 'all-time'
          ? prog.xp
          : scopedResults.reduce((sum, r) => sum + (r.xpEarned || r.correctAnswers * 25 + 250), 0);
      const lvl = getLevelForXp(prog.xp);
      const bestScore = scopedResults.reduce(
        (max, r) => Math.max(max, r.scorePercentage),
        0
      );
      const solved =
        scope === 'global' || scope === 'all-time'
          ? prog.questionsSolvedTotal
          : scopedResults.reduce((s, r) => s + r.totalQuestions, 0);

      entries.push({
        id: u.id,
        name: u.fullName,
        photoDataUrl: u.photoDataUrl,
        role: u.role,
        xp: scopedXp,
        level: lvl.level,
        title: lvl.title,
        badgesCount: prog.badges.length,
        achievementsCount: prog.achievements.length,
        bestScore,
        questionsSolved: solved,
      });
    }

    // Include guest bucket if guest has completed assessments
    const guestProg = loadUserProgress('guest', false);
    if (guestProg.results.length > 0) {
      const guestScoped = guestProg.results.filter(
        (r) => cutoffMs === Infinity || now - new Date(r.completedAt).getTime() <= cutoffMs
      );
      if (guestScoped.length > 0 || scope === 'global' || scope === 'all-time') {
        const lvl = getLevelForXp(guestProg.xp);
        entries.push({
          id: 'guest',
          name: guestScoped[0]?.candidateName || 'Guest Candidate',
          role: 'Candidate',
          xp:
            scope === 'global' || scope === 'all-time'
              ? guestProg.xp
              : guestScoped.reduce((sum, r) => sum + (r.xpEarned || 250), 0),
          level: lvl.level,
          title: lvl.title,
          badgesCount: guestProg.badges.length,
          achievementsCount: guestProg.achievements.length,
          bestScore: guestScoped.reduce((m, r) => Math.max(m, r.scorePercentage), 0),
          questionsSolved: guestProg.questionsSolvedTotal,
        });
      }
    }

    return entries
      .filter((e) => !searchName.trim() || e.name.toLowerCase().includes(searchName.trim().toLowerCase()))
      .sort((a, b) => {
        if (b.xp !== a.xp) return b.xp - a.xp;
        return b.bestScore - a.bestScore;
      });
  }, [scope, searchName, allLocalResults]);

  const uniqueTracks = useMemo(() => {
    const names = Array.from(new Set(allLocalResults.map((r) => r.trackName)));
    return ['All', ...names];
  }, [allLocalResults]);

  const rankedAttempts = useMemo(() => {
    const now = Date.now();
    const cutoffMs =
      scope === 'weekly'
        ? 7 * 24 * 60 * 60 * 1000
        : scope === 'monthly'
        ? 30 * 24 * 60 * 60 * 1000
        : Infinity;

    const q = searchName.trim().toLowerCase();
    return [...allLocalResults]
      .filter((r) => {
        const withinScope =
          cutoffMs === Infinity || now - new Date(r.completedAt).getTime() <= cutoffMs;
        const matchesTrack = trackFilter === 'All' || r.trackName === trackFilter;
        const matchesName = !q || r.candidateName.toLowerCase().includes(q);
        return withinScope && matchesTrack && matchesName;
      })
      .sort((a, b) => {
        if (b.scorePercentage !== a.scorePercentage) return b.scorePercentage - a.scorePercentage;
        return a.timeConsumedSeconds - b.timeConsumedSeconds;
      });
  }, [allLocalResults, scope, searchName, trackFilter]);

  const hasData = candidateRankings.length > 0 || allLocalResults.length > 0;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-white/10">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Candidate Leaderboard
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#A3AEC2]">
            Global, Weekly, Monthly, and All-Time rankings across XP, Badges, Achievements,
            Scores, and Questions Solved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-[#111827]">
            {(
              [
                { id: 'global', label: 'Global Rank' },
                { id: 'weekly', label: 'Weekly Rank' },
                { id: 'monthly', label: 'Monthly Rank' },
                { id: 'all-time', label: 'All-Time Rank' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  scope === tab.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#182134] dark:text-white'
                    : 'text-slate-600 dark:text-[#A3AEC2]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {currentUserResults.length > 0 && (
            <button
              type="button"
              onClick={onResetHistory}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134] whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset My Progress</span>
            </button>
          )}
        </div>
      </div>

      {!hasData ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-white/10 dark:bg-[#111827]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#7C3AED]/15 text-[#7C3AED] dark:text-[#00E5FF]">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
            Leaderboard Awaits Your First Submission
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-[#A3AEC2]">
            Sign up or complete any assessment track to enter the rankings and earn XP, badges,
            and certificates.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('tracks')}
            className="mt-6 rounded-lg bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
          >
            Start First Assessment
          </button>
        </div>
      ) : (
        <>
          {/* Filter Search */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="Filter by candidate name..."
                aria-label="Filter leaderboard by candidate name"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/10 dark:bg-[#111827] dark:text-white sm:w-64"
              />
            </div>

            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              aria-label="Filter attempts by track"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/10 dark:bg-[#111827] dark:text-white"
            >
              {uniqueTracks.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Tracks' : t}
                </option>
              ))}
            </select>
          </div>

          {/* Candidate XP & Mastery Rankings */}
          {candidateRankings.length > 0 && (
            <section className="mt-6">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Candidate Mastery Rankings
              </h2>
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#111827]">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-white/10 dark:text-[#A3AEC2]">
                      <th className="px-4 py-3 font-medium">Rank</th>
                      <th className="px-4 py-3 font-medium">Candidate</th>
                      <th className="px-4 py-3 font-medium">Level & Title</th>
                      <th className="px-4 py-3 text-right font-medium">XP</th>
                      <th className="px-4 py-3 text-right font-medium">Badges</th>
                      <th className="px-4 py-3 text-right font-medium">Achievements</th>
                      <th className="px-4 py-3 text-right font-medium">Best Score</th>
                      <th className="px-4 py-3 text-right font-medium">Questions Solved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                    {candidateRankings.map((c, idx) => {
                      const isMe = c.id === currentUserId;
                      return (
                        <tr
                          key={c.id}
                          className={
                            isMe
                              ? 'bg-[#7C3AED]/10'
                              : 'hover:bg-slate-50 dark:hover:bg-[#182134]/50'
                          }
                        >
                          <td className="px-4 py-3 font-mono text-xs font-bold tabular-nums text-[#7C3AED] dark:text-[#00E5FF]">
                            #{idx + 1}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <UserAvatar name={c.name} photoDataUrl={c.photoDataUrl} size="sm" />
                              <div>
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  {c.name} {isMe ? '(You)' : ''}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">
                                  {c.role}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-slate-700 dark:text-slate-200">
                            Lvl {c.level} · {c.title}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-[#7C3AED] dark:text-[#00E5FF]">
                            {c.xp.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {c.badgesCount}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {c.achievementsCount}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-[#22C55E]">
                            {c.bestScore}%
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {c.questionsSolved}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Individual Assessment Scores Table */}
          {rankedAttempts.length > 0 && (
            <section className="mt-8">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Top Assessment Submissions
              </h2>
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#111827]">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-white/10 dark:text-[#A3AEC2]">
                      <th className="px-4 py-3 font-medium">Rank</th>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Track</th>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 text-right font-medium">Score</th>
                      <th className="px-4 py-3 text-right font-medium">Accuracy</th>
                      <th className="px-4 py-3 text-right font-medium">Time Taken</th>
                      <th className="px-4 py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                    {rankedAttempts.map((entry, idx) => (
                      <tr key={entry.id} className="hover:bg-slate-50 dark:hover:bg-[#182134]/50">
                        <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums text-slate-500 dark:text-[#A3AEC2]">
                          #{idx + 1}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                          {entry.candidateName}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                          {entry.trackName}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3AEC2]">
                          {new Date(entry.completedAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                          {entry.correctAnswers}/{entry.totalQuestions}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-[#22C55E]">
                          {entry.scorePercentage}%
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                          {formatDuration(entry.timeConsumedSeconds)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onInspectResult(entry)}
                              className="text-xs font-medium text-[#7C3AED] hover:underline dark:text-[#00E5FF]"
                            >
                              Summary
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenCertificate(entry)}
                              aria-label={`Download certificate for ${entry.candidateName}`}
                              className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-[#182134]"
                            >
                              <FileBadge2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>PDF</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
