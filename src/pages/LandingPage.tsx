import { ArrowRight, Code2, Moon, Play, ShieldCheck, Sun, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { ASSESSMENT_TRACKS } from '../data/tracks';
import { getQuestionCountForTrack } from '../data/questions';
import { ParticleBackground } from '../components/ParticleBackground';
import { AppView, AssessmentTrack, DraftAssessment } from '../types/assessment';

interface LandingPageProps {
  theme: 'dark' | 'light';
  isSignedIn: boolean;
  userName?: string;
  draftAssessment?: DraftAssessment | null;
  onToggleTheme: () => void;
  onNavigate: (view: AppView) => void;
  onSelectTrack: (track: AssessmentTrack) => void;
  onResumeDraft: () => void;
  totalQuestionsCount: number;
  completedCount: number;
}

export function LandingPage({
  theme,
  isSignedIn,
  userName,
  draftAssessment,
  onToggleTheme,
  onNavigate,
  onSelectTrack,
  onResumeDraft,
  totalQuestionsCount,
  completedCount,
}: LandingPageProps) {
  const featuredTracks = ASSESSMENT_TRACKS.slice(0, 6);

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-white/10">
        <ParticleBackground theme={theme} />

        <div className="relative mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          {/* Workspace utility row */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs font-medium tracking-wide text-slate-600 dark:text-[#A3AEC2]">
              {totalQuestionsCount} Industry-Calibrated Questions · 15 Technical Tracks · 7 Career Paths
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('verify-certificate')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#111827]/80 dark:text-[#A3AEC2] dark:hover:text-white whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
                <span>Verify Certificate</span>
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#111827]/80 dark:text-[#A3AEC2] dark:hover:text-white whitespace-nowrap shrink-0"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {draftAssessment && (
            <div className="mb-8 flex flex-col justify-between gap-3 rounded-xl border border-[#7C3AED]/50 bg-[#7C3AED]/10 px-5 py-3.5 sm:flex-row sm:items-center">
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                Resume saved progress: <span className="font-semibold">{draftAssessment.trackName}</span>{' '}
                (Question {draftAssessment.currentIndex + 1} of {draftAssessment.questions.length})
              </p>
              <button
                type="button"
                onClick={onResumeDraft}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C3AED] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9] whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Continue Where You Left Off</span>
              </button>
            </div>
          )}

          {/* 2-Column Balanced Split Hero */}
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-center lg:col-span-7"
            >
              <h1
                className="font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Master Technical Interviews With Confidence
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-[#A3AEC2] sm:text-lg">
                Practice industry-inspired assessments, level up through gamified career paths,
                earn verifiable certifications, and track your engineering readiness.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('tracks')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7C3AED] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] whitespace-nowrap shrink-0"
                >
                  <span>Start Assessment</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('paths')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-[#111827] dark:text-white dark:hover:bg-[#182134] whitespace-nowrap shrink-0"
                >
                  <span>Explore Career Paths</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(isSignedIn ? 'profile' : 'auth')}
                  className="px-3 py-3 text-sm font-medium text-slate-700 underline-offset-4 hover:underline dark:text-[#A3AEC2] dark:hover:text-white whitespace-nowrap shrink-0"
                >
                  {isSignedIn ? `${userName || 'My'} Dashboard` : 'Create Free Account'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('analytics')}
                  className="px-3 py-3 text-sm font-medium text-slate-700 underline-offset-4 hover:underline dark:text-[#A3AEC2] dark:hover:text-white whitespace-nowrap shrink-0"
                >
                  View Analytics
                </button>
              </div>
            </motion.div>

            {/* Right Column Visual Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-slate-200 bg-slate-900 dark:border-white/10 dark:bg-[#111827]">
                <img
                  src="/src/assets/images/hero_engineering_workspace_1796577384558.jpg"
                  alt="Modern dark-mode technical engineering evaluation studio"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1E]/95 via-[#0A0F1E]/45 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <p className="text-xs font-medium text-[#00E5FF]">
                    Gamified Assessment Ecosystem
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-white">
                    XP Levels, Daily Streaks, Trophy Museum & Verified Credentials
                  </p>
                  <p className="mt-1.5 text-xs text-[#A3AEC2]">
                    LinkedIn share cards · 8 Master Certifications · 13 Auto-Awarded Badges
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 4-column KPI strip */}
          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 dark:border-white/10 dark:bg-white/10 lg:grid-cols-4">
            <div className="bg-white p-5 dark:bg-[#111827]">
              <p className="text-xs font-medium text-slate-500 dark:text-[#A3AEC2]">
                Assessment Tracks
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                15 Tracks · 7 Paths
              </p>
            </div>
            <div className="bg-white p-5 dark:bg-[#111827]">
              <p className="text-xs font-medium text-slate-500 dark:text-[#A3AEC2]">
                Technical Question Bank
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {totalQuestionsCount} Verified Items
              </p>
            </div>
            <div className="bg-white p-5 dark:bg-[#111827]">
              <p className="text-xs font-medium text-slate-500 dark:text-[#A3AEC2]">
                Gamification & Credentials
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                10 Levels · 8 Certs
              </p>
            </div>
            <div className="bg-white p-5 dark:bg-[#111827]">
              <p className="text-xs font-medium text-slate-500 dark:text-[#A3AEC2]">
                Your Completed Runs
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {completedCount} {completedCount === 1 ? 'Assessment' : 'Assessments'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Assessment Tracks */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              01. Featured Assessment Tracks
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-[#A3AEC2]">
              Role-calibrated evaluations combining code reading, debugging, architecture scenarios,
              and algorithmic complexity analysis.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tracks')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7C3AED] hover:text-[#6D28D9] dark:text-[#00E5FF] dark:hover:text-[#00E5FF]/80 whitespace-nowrap shrink-0"
          >
            <span>View all 15 tracks</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredTracks.map((track) => {
            const count = getQuestionCountForTrack(track.categories);
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(track)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 text-left transition-colors hover:border-[#7C3AED]/60 dark:border-white/10 dark:bg-[#111827] dark:hover:border-[#7C3AED]"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-[#A3AEC2]">
                    {track.domainGroup} · {track.defaultDifficulty} · {count} Questions
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 group-hover:text-[#7C3AED] dark:text-white dark:group-hover:text-[#00E5FF] transition-colors">
                    {track.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3AEC2]">
                    {track.subtitle}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-white/10 dark:text-[#A3AEC2]">
                  <span className="tabular-nums">
                    ~{track.estimatedDurationMins} min · {track.successRate}% pass rate
                  </span>
                  <span className="font-semibold text-[#7C3AED] dark:text-[#8B5CF6]">
                    Configure →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mock Interview & Trophy Room Split */}
      <section className="border-t border-slate-200 bg-slate-100/70 dark:border-white/10 dark:bg-[#111827]/40">
        <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#7C3AED]/15 text-[#7C3AED] dark:text-[#00E5FF]">
                  <Code2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Mock Interview Arena
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">
                    30m Screen · 60m Full-Stack · 90m Staff Loop
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-600 dark:text-[#A3AEC2]">
                Timed hiring simulations with real countdown enforcement, readiness scoring, and
                bonus XP rewards.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('mock-interview')}
                className="mt-5 rounded-lg bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
              >
                Enter Mock Interview Mode
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FBBF24]/15 text-[#D97706] dark:text-[#FBBF24]">
                  <Trophy className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    TechHire Trophy Room
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">
                    Certificates · Rare Badges · Milestone Tiers
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-600 dark:text-[#A3AEC2]">
                Inspect your virtual museum of unlocked badges, Bronze-to-Diamond achievement tiers,
                and LinkedIn-ready credentials.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('trophy-room')}
                className="mt-5 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100 dark:border-white/15 dark:text-white dark:hover:bg-[#182134]"
              >
                Explore Trophy Room
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
