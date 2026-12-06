import { ArrowRight, CheckCircle2, Circle, Compass } from 'lucide-react';
import { CAREER_PATHS } from '../data/paths';
import { ASSESSMENT_TRACKS } from '../data/tracks';
import { AssessmentTrack, UserProgressState } from '../types/assessment';

interface PathsPageProps {
  progress: UserProgressState;
  onSelectTrack: (track: AssessmentTrack) => void;
}

export function PathsPage({ progress, onSelectTrack }: PathsPageProps) {
  const handleLaunchStep = (trackId: string) => {
    const found = ASSESSMENT_TRACKS.find((t) => t.id === trackId);
    if (found) onSelectTrack(found);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-8 dark:border-white/10">
        <p className="text-xs font-medium text-[#7C3AED] dark:text-[#00E5FF]">
          Structured Engineering Journeys
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Company-Inspired Learning Paths
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-[#A3AEC2]">
          Follow multi-track preparation journeys modeled after real engineering hiring bars.
          Completing every stage unlocks exclusive badges, milestone achievements, and Master
          Certifications.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {CAREER_PATHS.map((path) => {
          const stepStates = path.steps.map((step) => {
            const best = progress.results
              .filter((r) => r.trackId === step.trackId)
              .reduce((max, r) => Math.max(max, r.scorePercentage), 0);
            return {
              ...step,
              bestScore: best,
              completed: best >= step.minScore,
            };
          });

          const completedCount = stepStates.filter((s) => s.completed).length;
          const pct = Math.round((completedCount / path.steps.length) * 100);
          const nextStep = stepStates.find((s) => !s.completed) || stepStates[0];

          return (
            <article
              key={path.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#7C3AED] dark:text-[#00E5FF]">
                    {path.companyInspired}
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-[#A3AEC2]">
                    {completedCount}/{path.steps.length} Complete ({pct}%)
                  </span>
                </div>

                <h2 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
                  {path.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#A3AEC2]">
                  {path.description}
                </p>

                {/* Progress Bar */}
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#22C55E] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Ordered Stages */}
                <div className="mt-5 space-y-2.5">
                  {stepStates.map((st, idx) => (
                    <div
                      key={st.trackId}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-white/10 dark:bg-[#182134]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {st.completed ? (
                          <CheckCircle2
                            className="h-4 w-4 text-[#22C55E] shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="h-4 w-4 text-slate-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate text-xs font-medium text-slate-900 dark:text-white">
                          0{idx + 1}. {st.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#A3AEC2]">
                          {st.bestScore > 0 ? `Best ${st.bestScore}%` : `Req ${st.minScore}%`}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleLaunchStep(st.trackId)}
                          className="text-xs font-semibold text-[#7C3AED] hover:underline dark:text-[#00E5FF]"
                        >
                          {st.completed ? 'Retake' : 'Start'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Unlocks Matrix */}
                <div className="mt-5 border-t border-slate-100 pt-4 text-xs dark:border-white/10">
                  <p className="font-semibold text-slate-900 dark:text-white">Path Unlocks</p>
                  <p className="mt-1 text-slate-600 dark:text-[#A3AEC2]">
                    Badge: {path.unlocks.badgeTitle} · Achievement: {path.unlocks.achievementTitle}
                  </p>
                  <p className="mt-0.5 text-slate-600 dark:text-[#A3AEC2]">
                    Certificate: {path.unlocks.certificateTitle} · Assessments:{' '}
                    {path.unlocks.assessments.join(', ')}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => handleLaunchStep(nextStep.trackId)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7C3AED] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {pct === 100 ? 'Review Path Assessments' : `Continue: ${nextStep.label}`}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
