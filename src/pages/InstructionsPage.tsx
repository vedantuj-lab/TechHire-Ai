import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { DIFFICULTY_LEVELS, getQuestionsForTrack } from '../data/questions';
import { AssessmentTrack, DifficultyLevel } from '../types/assessment';

interface InstructionsPageProps {
  track: AssessmentTrack;
  initialCandidateName: string;
  onBack: () => void;
  onStart: (config: {
    candidateName: string;
    difficulty: DifficultyLevel | 'All';
    questionLimit: number;
  }) => void;
}

export function InstructionsPage({
  track,
  initialCandidateName,
  onBack,
  onStart,
}: InstructionsPageProps) {
  const [candidateName, setCandidateName] = useState(initialCandidateName);
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'All'>('All');
  const [questionLimit, setQuestionLimit] = useState<number>(10);
  const [nameError, setNameError] = useState('');

  const availablePool = getQuestionsForTrack(track.categories, difficulty);
  const maxSelectable = Math.min(25, availablePool.length);

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = candidateName.trim();
    if (!cleaned) {
      setNameError('Enter your full name for scoring and certificate verification.');
      return;
    }
    setNameError('');
    onStart({
      candidateName: cleaned,
      difficulty,
      questionLimit: Math.min(questionLimit, availablePool.length),
    });
  };

  return (
    <div className="mx-auto max-w-[960px] px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Tracks</span>
      </button>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#111827]">
        <p className="text-xs font-medium text-[#7C3AED] dark:text-[#00E5FF]">
          {track.domainGroup} · Assessment Configuration
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {track.name}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3AEC2]">
          {track.subtitle}
        </p>

        <form onSubmit={handleLaunch} className="mt-8 space-y-8">
          {/* Candidate Name */}
          <div>
            <label
              htmlFor="candidate-name-input"
              className="block text-sm font-medium text-slate-900 dark:text-white"
            >
              Candidate Name (displayed on Leaderboard & PDF Certificate)
            </label>
            <input
              id="candidate-name-input"
              type="text"
              value={candidateName}
              onChange={(e) => {
                setCandidateName(e.target.value);
                if (nameError) setNameError('');
              }}
              placeholder="e.g. Jordan Rivera"
              className="mt-2 w-full max-w-md rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED] dark:border-white/15 dark:bg-[#182134] dark:text-white"
            />
            {nameError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[#EF4444]">
                {nameError}
              </p>
            )}
          </div>

          {/* Difficulty Selection */}
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              Select Difficulty Tier
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#A3AEC2]">
              Higher difficulty tiers carry greater weight in your Interview Readiness calculation.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {(['All', ...DIFFICULTY_LEVELS] as const).map((level) => {
                const active = difficulty === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-[#7C3AED] dark:border-[#00E5FF] dark:bg-[#00E5FF]/10 dark:text-[#00E5FF]'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-[#182134] dark:text-[#A3AEC2] dark:hover:text-white'
                    }`}
                  >
                    {level === 'All' ? 'Mixed (All)' : level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Volume */}
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              Assessment Length
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[8, 10, 15, 20].map((qty) => {
                const disabled = qty > maxSelectable && qty !== 8;
                const effectiveQty = Math.min(qty, availablePool.length);
                const active = questionLimit === effectiveQty && !disabled;
                return (
                  <button
                    key={qty}
                    type="button"
                    disabled={disabled}
                    onClick={() => setQuestionLimit(effectiveQty)}
                    className={`rounded-lg border px-4 py-2 text-xs font-semibold tabular-nums transition-colors disabled:opacity-40 ${
                      active
                        ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-[#182134] dark:text-[#A3AEC2]'
                    }`}
                  >
                    {qty} Questions
                  </button>
                );
              })}
            </div>
          </div>

          {/* Instructions Summary */}
          <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3 dark:border-white/10">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 text-[#7C3AED] dark:text-[#00E5FF] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Timed Environment
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-[#A3AEC2]">
                  Dynamic timer calculated per question complexity. Auto-submits when time expires.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-[#22C55E] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Scoring Rules
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-[#A3AEC2]">
                  +1 point per correct answer. 0 points for wrong or skipped items (no negative penalty).
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Navigation & Bookmarks
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-[#A3AEC2]">
                  Bookmark questions for review later, skip freely, or use keyboard keys 1–4 and arrows.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-6 dark:border-white/10">
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#7C3AED] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              Begin Timed Assessment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
