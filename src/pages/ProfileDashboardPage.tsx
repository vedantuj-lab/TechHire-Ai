import { useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  Camera,
  Coins,
  FileBadge2,
  Flame,
  Heart,
  LogOut,
  Play,
  Share2,
  Sparkles,
  Trash2,
  Trophy,
} from 'lucide-react';
import { ACHIEVEMENT_CATALOG, BADGE_CATALOG } from '../data/gamificationData';
import { QUESTION_BANK } from '../data/questions';
import { SharePayload } from '../components/SocialShareModal';
import { UserAvatar } from '../components/UserAvatar';
import {
  AppView,
  AssessmentResult,
  IssuedCertificate,
  UserAccount,
  UserProgressState,
  UserRole,
} from '../types/assessment';
import { ALLOWED_ROLES, processAvatarUpload } from '../utils/auth';
import { getNextLevelProgress } from '../utils/gamification';
import { computeReadinessBreakdown, formatDuration } from '../utils/scoring';

interface ProfileDashboardPageProps {
  user: UserAccount;
  progress: UserProgressState;
  leaderboardRank: number | null;
  canClaimDaily: boolean;
  onOpenDailyModal: () => void;
  onUpdateProfile: (
    updates: Partial<Pick<UserAccount, 'fullName' | 'organization' | 'role' | 'photoDataUrl'>>
  ) => void;
  onLogout: () => void;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
  onInspectResult: (result: AssessmentResult) => void;
  onOpenCertificate: (cert: IssuedCertificate) => void;
  onShare: (payload: SharePayload) => void;
  onNavigate: (view: AppView) => void;
}

export function ProfileDashboardPage({
  user,
  progress,
  leaderboardRank,
  canClaimDaily,
  onOpenDailyModal,
  onUpdateProfile,
  onLogout,
  onResumeDraft,
  onDiscardDraft,
  onInspectResult,
  onOpenCertificate,
  onShare,
  onNavigate,
}: ProfileDashboardPageProps) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user.fullName);
  const [editOrg, setEditOrg] = useState(user.organization);
  const [editRole, setEditRole] = useState<UserRole>(user.role);
  const [photoErr, setPhotoErr] = useState('');
  const [savedTab, setSavedTab] = useState<'history' | 'skills' | 'saved'>('history');

  const levelInfo = getNextLevelProgress(progress.xp);
  const readiness = computeReadinessBreakdown(progress.results);

  const unlockedBadgeIds = new Set(progress.badges.map((b) => b.id));
  const unlockedAchIds = new Set(progress.achievements.map((a) => a.id));

  const skillBars = useMemo(() => {
    const map: Record<string, { correct: number; total: number }> = {};
    progress.results.forEach((res) => {
      Object.entries(res.categoryBreakdown).forEach(([cat, st]) => {
        if (!map[cat]) map[cat] = { correct: 0, total: 0 };
        map[cat].correct += st.correct;
        map[cat].total += st.total;
      });
    });
    return Object.entries(map)
      .map(([cat, data]) => ({
        category: cat,
        pct: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
        total: data.total,
      }))
      .sort((a, b) => b.pct - a.pct);
  }, [progress.results]);

  const savedQuestions = useMemo(() => {
    const idSet = new Set([
      ...progress.bookmarkedQuestionIds,
      ...progress.favoriteQuestionIds,
    ]);
    return QUESTION_BANK.filter((q) => idSet.has(q.id));
  }, [progress.bookmarkedQuestionIds, progress.favoriteQuestionIds]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoErr('');
    try {
      const dataUrl = await processAvatarUpload(file);
      onUpdateProfile({ photoDataUrl: dataUrl });
    } catch (err) {
      setPhotoErr(err instanceof Error ? err.message : 'Unable to upload photo.');
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (editName.trim().length < 2) return;
    onUpdateProfile({
      fullName: editName.trim(),
      organization: editOrg.trim() || 'Independent Engineer',
      role: editRole,
    });
    setEditing(false);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Profile Header Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#111827]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative w-fit">
              <UserAvatar name={user.fullName} photoDataUrl={user.photoDataUrl} size="xl" />
              <label
                title="Change profile photo"
                className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-100 dark:border-white/20 dark:bg-[#182134] dark:text-white"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div>
              <p className="text-xs font-medium text-[#7C3AED] dark:text-[#00E5FF]">
                {user.role} · {user.organization} · @{user.username}
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                {user.fullName}
              </h1>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#A3AEC2]">
                {user.email} · Level {levelInfo.current.level}: {levelInfo.current.title}
              </p>
              {photoErr && <p className="mt-1 text-xs text-[#EF4444]">{photoErr}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenDailyModal}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                canClaimDaily
                  ? 'border-[#FBBF24] bg-[#FBBF24]/15 text-[#D97706] dark:text-[#FBBF24]'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]'
              }`}
            >
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span>{canClaimDaily ? 'Claim Daily XP' : `${progress.currentStreak}-Day Streak`}</span>
            </button>

            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
            >
              {editing ? 'Cancel Edit' : 'Edit Profile'}
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EF4444]/40 px-3.5 py-2 text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/10"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Inline Profile Editor */}
        {editing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-4 dark:border-white/10"
          >
            <div>
              <label className="block text-xs text-slate-500 dark:text-[#A3AEC2]">Full Name</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-[#182134] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-[#A3AEC2]">
                College / Organization
              </label>
              <input
                type="text"
                value={editOrg}
                onChange={(e) => setEditOrg(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-[#182134] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-[#A3AEC2]">Role</label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as UserRole)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-[#182134] dark:text-white"
              >
                {ALLOWED_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-lg bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}

        {/* Level & XP Bar */}
        <div className="mt-6 border-t border-slate-200 pt-5 dark:border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-900 dark:text-white">
              Level {levelInfo.current.level} · {levelInfo.current.title}
            </span>
            <span className="font-mono tabular-nums text-slate-500 dark:text-[#A3AEC2]">
              {progress.xp.toLocaleString()} XP Total
              {levelInfo.next
                ? ` · ${levelInfo.xpNeededForNext.toLocaleString()} XP to Level ${levelInfo.next.level}`
                : ' · Max Level'}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-[#7C3AED] transition-all duration-300"
              style={{ width: `${levelInfo.percentToNext}%` }}
            />
          </div>
        </div>

        {/* 8-Metric Dashboard Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">XP Points</p>
            <p className="mt-1 font-mono text-base font-bold tabular-nums text-[#7C3AED] dark:text-[#00E5FF]">
              {progress.xp.toLocaleString()}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Coins</p>
            <p className="mt-1 inline-flex items-center gap-1 font-mono text-base font-bold tabular-nums text-[#D97706] dark:text-[#FBBF24]">
              <Coins className="h-3.5 w-3.5" aria-hidden="true" />
              {progress.coins.toLocaleString()}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Streak</p>
            <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
              {progress.currentStreak}d
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Readiness</p>
            <p className="mt-1 font-mono text-base font-bold tabular-nums text-[#22C55E]">
              {readiness.overall}%
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Assessments</p>
            <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
              {progress.results.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Badges</p>
            <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
              {progress.badges.length} / {BADGE_CATALOG.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Certificates</p>
            <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
              {progress.certificates.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Global Rank</p>
            <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
              {leaderboardRank ? `#${leaderboardRank}` : '—'}
            </p>
          </div>
        </div>
      </section>

      {/* Continue Where You Left Off Draft Banner */}
      {progress.draftAssessment && (
        <section className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-[#7C3AED]/50 bg-[#7C3AED]/10 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-[#7C3AED] dark:text-[#00E5FF]">
              Saved Assessment Draft · Continue Where You Left Off
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
              {progress.draftAssessment.trackName}
            </h2>
            <p className="mt-0.5 font-mono text-xs text-slate-600 dark:text-[#A3AEC2]">
              Question {progress.draftAssessment.currentIndex + 1} of{' '}
              {progress.draftAssessment.questions.length} ·{' '}
              {Object.keys(progress.draftAssessment.answers).length} answered ·{' '}
              {formatDuration(progress.draftAssessment.secondsRemaining)} remaining
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onDiscardDraft}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-[#182134] dark:text-[#A3AEC2]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Discard</span>
            </button>
            <button
              type="button"
              onClick={onResumeDraft}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resume Assessment</span>
            </button>
          </div>
        </section>
      )}

      {/* Quick Actions Strip */}
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('tracks')}
          className="rounded-lg bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
        >
          Start New Assessment
        </button>
        <button
          type="button"
          onClick={() => onNavigate('paths')}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-[#111827] dark:text-white"
        >
          Explore Career Paths
        </button>
        <button
          type="button"
          onClick={() => onNavigate('trophy-room')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-[#111827] dark:text-white"
        >
          <Trophy className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
          <span>Enter Trophy Room</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('verify-certificate')}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-[#111827] dark:text-white"
        >
          Verify Certificate ID
        </button>
      </div>

      {/* Recent Activity / Skill Progress / Saved Questions Tabs */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/10">
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#182134]">
            <button
              type="button"
              onClick={() => setSavedTab('history')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                savedTab === 'history'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#111827] dark:text-white'
                  : 'text-slate-600 dark:text-[#A3AEC2]'
              }`}
            >
              Recent Activity ({progress.results.length})
            </button>
            <button
              type="button"
              onClick={() => setSavedTab('skills')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                savedTab === 'skills'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#111827] dark:text-white'
                  : 'text-slate-600 dark:text-[#A3AEC2]'
              }`}
            >
              Skill Progress ({skillBars.length})
            </button>
            <button
              type="button"
              onClick={() => setSavedTab('saved')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                savedTab === 'saved'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#111827] dark:text-white'
                  : 'text-slate-600 dark:text-[#A3AEC2]'
              }`}
            >
              Bookmarks & Favorites ({savedQuestions.length})
            </button>
          </div>
        </div>

        {savedTab === 'history' && (
          <div className="mt-5">
            {progress.results.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500 dark:text-[#A3AEC2]">
                No completed assessments yet. Launch any track to record your first score and earn XP.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-white/10">
                {progress.results.map((res) => (
                  <div
                    key={res.id}
                    className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                        {res.trackName}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-[#A3AEC2]">
                        {new Date(res.completedAt).toLocaleDateString()} · {res.scorePercentage}% (
                        {res.correctAnswers}/{res.totalQuestions}) · {res.performanceLevel}
                        {res.xpEarned ? ` · +${res.xpEarned} XP` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectResult(res)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2]"
                      >
                        Review & Feedback
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {savedTab === 'skills' && (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {skillBars.length === 0 ? (
              <p className="col-span-2 py-6 text-center text-sm text-slate-500 dark:text-[#A3AEC2]">
                Complete assessments to measure your category-level skill proficiency bars.
              </p>
            ) : (
              skillBars.map((s) => (
                <div
                  key={s.category}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#182134]"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {s.category}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-[#7C3AED] dark:text-[#00E5FF]">
                      {s.pct}% ({s.total} Qs)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#22C55E]"
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {savedTab === 'saved' && (
          <div className="mt-5 space-y-3">
            {savedQuestions.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500 dark:text-[#A3AEC2]">
                Bookmark or favorite questions during assessments or review mode to study them here.
              </p>
            ) : (
              savedQuestions.map((q) => {
                const isFav = progress.favoriteQuestionIds.includes(q.id);
                const isBook = progress.bookmarkedQuestionIds.includes(q.id);
                return (
                  <div
                    key={q.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#182134]"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#A3AEC2]">
                      <span>
                        {q.category} · {q.difficulty}
                      </span>
                      <div className="flex items-center gap-2">
                        {isFav && (
                          <span className="inline-flex items-center gap-1 text-[#EF4444]">
                            <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                            Favorite
                          </span>
                        )}
                        {isBook && (
                          <span className="inline-flex items-center gap-1 text-[#FBBF24]">
                            <Bookmark className="h-3 w-3" aria-hidden="true" />
                            Bookmarked
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                      {q.question}
                    </p>
                    <p className="mt-1 text-xs text-[#22C55E]">Answer: {q.answer}</p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-[#A3AEC2]">
                      {q.explanation}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}
      </section>

      {/* Certificates & Badges Earned */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Certificates */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Certificates Earned
            </h2>
            <FileBadge2 className="h-5 w-5 text-[#7C3AED] dark:text-[#00E5FF]" aria-hidden="true" />
          </div>
          {progress.certificates.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500 dark:text-[#A3AEC2]">
              Complete any assessment to earn a verified downloadable PDF certificate.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {progress.certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#182134]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {cert.title}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 dark:text-[#A3AEC2]">
                      {cert.id} · {cert.completionScore}% · {cert.certificateType}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onShare({
                          kind: 'Certificate',
                          title: cert.title,
                          subtitle: cert.certificateType,
                          metricLabel: 'Verified Score',
                          metricValue: `${cert.completionScore}% · ${cert.skillLevel}`,
                          ownerName: cert.ownerName,
                          verificationId: cert.id,
                        })
                      }
                      aria-label={`Share ${cert.title}`}
                      className="rounded-md border border-slate-300 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200"
                    >
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenCertificate(cert)}
                      className="rounded-md bg-[#7C3AED] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                    >
                      Open
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Badges & Achievements Preview */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Badges & Achievements
            </h2>
            <Sparkles className="h-5 w-5 text-[#FBBF24]" aria-hidden="true" />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {BADGE_CATALOG.filter((b) => unlockedBadgeIds.has(b.id)).map((badge) => (
              <div
                key={badge.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/5 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                    {badge.title}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-[#A3AEC2]">
                    {badge.rarity} · {badge.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onShare({
                      kind: 'Badge',
                      title: badge.title,
                      subtitle: badge.description,
                      metricLabel: 'Rarity Tier',
                      metricValue: badge.rarity,
                      ownerName: user.fullName,
                    })
                  }
                  aria-label={`Share ${badge.title} badge`}
                  className="rounded p-1 text-slate-500 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}

            {ACHIEVEMENT_CATALOG.filter((a) => unlockedAchIds.has(a.id)).map((ach) => (
              <div
                key={ach.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#22C55E]/30 bg-[#22C55E]/5 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                    {ach.title}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-[#A3AEC2]">
                    {ach.tier} · +{ach.xpBonus} XP
                  </p>
                </div>
                <Award className="h-4 w-4 text-[#22C55E] shrink-0" aria-hidden="true" />
              </div>
            ))}
          </div>

          {progress.badges.length === 0 && progress.achievements.length === 0 && (
            <p className="mt-4 text-xs text-slate-500 dark:text-[#A3AEC2]">
              Complete tracks and maintain streaks to unlock badges and tiered achievements.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
