import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Grid3X3,
  Heart,
  SkipForward,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SubmissionModal } from '../components/SubmissionModal';
import { AssessmentResult, DifficultyLevel, DraftAssessment, Question } from '../types/assessment';
import { computeAssessmentResult, formatDuration } from '../utils/scoring';

interface AssessmentPortalPageProps {
  candidateName: string;
  trackId: string;
  trackName: string;
  difficultyFilter: DifficultyLevel | 'All';
  isMockInterview: boolean;
  mockDurationMins?: number;
  questions: Question[];
  totalSecondsAllocated: number;
  initialDraft?: DraftAssessment | null;
  savedFavorites: string[];
  onToggleFavorite: (questionId: string) => void;
  onSaveDraft: (draft: DraftAssessment | null) => void;
  onComplete: (result: AssessmentResult) => void;
  onExit: () => void;
}

export function AssessmentPortalPage({
  candidateName,
  trackId,
  trackName,
  difficultyFilter,
  isMockInterview,
  mockDurationMins,
  questions,
  totalSecondsAllocated,
  initialDraft,
  savedFavorites,
  onToggleFavorite,
  onSaveDraft,
  onComplete,
  onExit,
}: AssessmentPortalPageProps) {
  const [currentIndex, setCurrentIndex] = useState(initialDraft?.currentIndex ?? 0);
  const [answers, setAnswers] = useState<Record<string, string>>(initialDraft?.answers ?? {});
  const [skippedIds, setSkippedIds] = useState<Set<string>>(
    () => new Set(initialDraft?.skippedIds ?? [])
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(
    () => new Set(initialDraft?.bookmarkedIds ?? [])
  );
  const [questionTimes, setQuestionTimes] = useState<Record<string, number>>(
    initialDraft?.questionTimes ?? {}
  );
  const [secondsRemaining, setSecondsRemaining] = useState(
    initialDraft?.secondsRemaining ?? totalSecondsAllocated
  );
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);

  const submittedRef = useRef(false);
  const currentQuestion = questions[currentIndex];

  // Auto-save progress draft whenever answers, bookmarks, index, or timer milestone changes
  useEffect(() => {
    if (submittedRef.current) return;
    onSaveDraft({
      trackId,
      trackName,
      difficultyFilter,
      isMockInterview,
      mockDurationMins,
      questions,
      totalSecondsAllocated,
      secondsRemaining,
      currentIndex,
      answers,
      skippedIds: Array.from(skippedIds),
      bookmarkedIds: Array.from(bookmarkedIds),
      favoriteIds: savedFavorites,
      questionTimes,
      updatedAt: new Date().toISOString(),
    });
  }, [
    answers,
    bookmarkedIds,
    currentIndex,
    difficultyFilter,
    isMockInterview,
    mockDurationMins,
    onSaveDraft,
    questionTimes,
    questions,
    savedFavorites,
    skippedIds,
    totalSecondsAllocated,
    trackId,
    trackName,
  ]);

  const finalizeAssessment = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    onSaveDraft(null);
    const consumed = Math.max(1, totalSecondsAllocated - secondsRemaining);
    const result = computeAssessmentResult({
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
      totalTimeConsumedSeconds: consumed,
    });
    result.questionRecords = result.questionRecords.map((rec) => ({
      ...rec,
      isFavorite: savedFavorites.includes(rec.questionId),
    }));
    onComplete(result);
  }, [
    answers,
    bookmarkedIds,
    candidateName,
    difficultyFilter,
    isMockInterview,
    mockDurationMins,
    onComplete,
    onSaveDraft,
    questionTimes,
    questions,
    savedFavorites,
    secondsRemaining,
    skippedIds,
    totalSecondsAllocated,
    trackId,
    trackName,
  ]);

  // Global countdown + per-question time tracking
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
      if (currentQuestion) {
        setQuestionTimes((prev) => ({
          ...prev,
          [currentQuestion.id]: (prev[currentQuestion.id] || 0) + 1,
        }));
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [currentQuestion]);

  useEffect(() => {
    if (secondsRemaining === 0 && !submittedRef.current) {
      finalizeAssessment();
    }
  }, [secondsRemaining, finalizeAssessment]);

  const handleSelectOption = useCallback(
    (option: string) => {
      if (!currentQuestion) return;
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: option }));
      setSkippedIds((prev) => {
        if (!prev.has(currentQuestion.id)) return prev;
        const next = new Set(prev);
        next.delete(currentQuestion.id);
        return next;
      });
    },
    [currentQuestion]
  );

  const handleToggleBookmark = useCallback(() => {
    if (!currentQuestion) return;
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) {
        next.delete(currentQuestion.id);
      } else {
        next.add(currentQuestion.id);
      }
      return next;
    });
  }, [currentQuestion]);

  const handleSkipQuestion = useCallback(() => {
    if (!currentQuestion) return;
    setSkippedIds((prev) => {
      const next = new Set(prev);
      next.add(currentQuestion.id);
      return next;
    });
    setAnswers((prev) => {
      if (!(currentQuestion.id in prev)) return prev;
      const copy = { ...prev };
      delete copy[currentQuestion.id];
      return copy;
    });
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, currentQuestion, questions.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((i) => Math.max(0, i - 1));
  }, []);

  const goNext = useCallback(() => {
    setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
  }, [questions.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isSubmitModalOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (['1', '2', '3', '4'].includes(e.key) && currentQuestion) {
        const idx = Number(e.key) - 1;
        if (currentQuestion.options[idx]) {
          handleSelectOption(currentQuestion.options[idx]);
        }
      } else if (e.key === 'ArrowRight') {
        goNext();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key.toLowerCase() === 'b') {
        handleToggleBookmark();
      } else if (e.key.toLowerCase() === 's') {
        handleSkipQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentQuestion,
    goNext,
    goPrev,
    handleSelectOption,
    handleSkipQuestion,
    handleToggleBookmark,
    isSubmitModalOpen,
  ]);

  const metrics = useMemo(() => {
    const answeredIds = Object.keys(answers);
    const completedCount = answeredIds.length;
    const skippedCount = skippedIds.size;
    const remainingCount = Math.max(0, questions.length - completedCount - skippedCount);

    let correctSoFar = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.answer) correctSoFar += 1;
    });

    const currentAccuracy =
      completedCount > 0 ? Math.round((correctSoFar / completedCount) * 100) : 0;
    const estimatedScore =
      questions.length > 0 ? Math.round((correctSoFar / questions.length) * 100) : 0;
    const progressPct = Math.round(((completedCount + skippedCount) / questions.length) * 100);

    return {
      completedCount,
      skippedCount,
      remainingCount,
      correctSoFar,
      currentAccuracy,
      estimatedScore,
      progressPct,
    };
  }, [answers, questions, skippedIds]);

  if (!currentQuestion) return null;

  const isBookmarked = bookmarkedIds.has(currentQuestion.id);
  const isFavorite = savedFavorites.includes(currentQuestion.id);
  const selectedOption = answers[currentQuestion.id];
  const isCriticalTime = secondsRemaining <= 60;
  const isWarningTime = secondsRemaining > 60 && secondsRemaining <= 300;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3 dark:border-white/10">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-[#A3AEC2]">
              {isMockInterview ? 'Mock Hiring Simulation' : 'Technical Assessment'} ·{' '}
              {currentQuestion.category} · {currentQuestion.difficulty} · Progress auto-saved
            </p>
            <h1 className="font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">
              {trackName}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div
              aria-live="polite"
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold tabular-nums ${
                isCriticalTime
                  ? 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]'
                  : isWarningTime
                  ? 'border-[#FBBF24]/40 bg-[#FBBF24]/10 text-[#FBBF24]'
                  : 'border-slate-200 bg-slate-50 text-slate-900 dark:border-white/10 dark:bg-[#182134] dark:text-white'
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{formatDuration(secondsRemaining)}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowMobileNav((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 lg:hidden dark:border-white/15 dark:text-[#A3AEC2]"
            >
              <Grid3X3 className="h-4 w-4" aria-hidden="true" />
              <span>Questions</span>
            </button>

            <button
              type="button"
              onClick={onExit}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
            >
              Save & Exit
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
          <div>
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Current Score</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
              {metrics.correctSoFar} pts
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Completed</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#22C55E]">
              {metrics.completedCount} / {questions.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Remaining</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
              {metrics.remainingCount}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Accuracy</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#7C3AED] dark:text-[#00E5FF]">
              {metrics.currentAccuracy}%
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Progress</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
              {metrics.progressPct}%
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-[#A3AEC2]">Candidate</p>
            <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
              {candidateName}
            </p>
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-[#7C3AED] transition-all duration-200"
            style={{ width: `${metrics.progressPct}%` }}
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#111827]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-slate-500 dark:text-[#A3AEC2]">
                  <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                    Question {currentIndex + 1} of {questions.length}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{currentQuestion.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{currentQuestion.difficulty}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{currentQuestion.type}</span>
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(currentQuestion.id)}
                    aria-pressed={isFavorite}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isFavorite
                        ? 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-[#A3AEC2] dark:hover:bg-[#182134]'
                    }`}
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleBookmark}
                    aria-pressed={isBookmarked}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isBookmarked
                        ? 'border-[#FBBF24]/50 bg-[#FBBF24]/15 text-[#D97706] dark:text-[#FBBF24]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-[#A3AEC2] dark:hover:bg-[#182134]'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                  </button>
                </div>
              </div>

              <p className="mt-2 text-xs text-slate-500 dark:text-[#A3AEC2]">
                Inspired by {currentQuestion.companyInspired}
              </p>

              <h2 className="mt-4 font-display text-xl font-semibold leading-snug text-slate-900 dark:text-white">
                {currentQuestion.question}
              </h2>

              {currentQuestion.codeSnippet && (
                <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-white/10">
                  <code>{currentQuestion.codeSnippet}</code>
                </pre>
              )}

              <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer choices">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = selectedOption === option;
                  const keyLabel = ['A', 'B', 'C', 'D'][idx] || String(idx + 1);
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectOption(option)}
                      className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                        isSelected
                          ? 'border-[#7C3AED] bg-[#7C3AED]/10 text-slate-900 dark:border-[#00E5FF] dark:bg-[#00E5FF]/10 dark:text-white'
                          : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-[#182134]/70 dark:text-slate-200 dark:hover:border-white/25'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                          isSelected
                            ? 'bg-[#7C3AED] text-white dark:bg-[#00E5FF] dark:text-[#0A0F1E]'
                            : 'border border-slate-300 bg-white text-slate-600 dark:border-white/15 dark:bg-[#111827] dark:text-[#A3AEC2]'
                        }`}
                      >
                        {isSelected ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : keyLabel}
                      </span>
                      <span className="text-sm leading-relaxed">{option}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={currentIndex === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSkipQuestion}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
                  >
                    <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Skip</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {currentIndex < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={goNext}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9]"
                    >
                      <span>Next Question</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsSubmitModalOpen(true)}
                      className="rounded-lg bg-[#22C55E] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#16A34A]"
                    >
                      Finish & Review Submit
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <aside
          aria-label="Question navigator"
          className={`lg:col-span-4 ${showMobileNav ? 'block' : 'hidden lg:block'}`}
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111827]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Question Navigator
              </h2>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3AEC2]">
                {questions.length} Items
              </span>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = Boolean(answers[q.id]);
                const isSkipped = skippedIds.has(q.id);
                const isMarked = bookmarkedIds.has(q.id);

                let styleClass =
                  'border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-[#182134] dark:text-[#A3AEC2]';
                if (isAnswered) {
                  styleClass =
                    'border-[#22C55E]/50 bg-[#22C55E]/15 text-[#15803D] dark:text-[#22C55E]';
                } else if (isSkipped) {
                  styleClass =
                    'border-[#FBBF24]/50 bg-[#FBBF24]/15 text-[#B45309] dark:text-[#FBBF24]';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowMobileNav(false);
                    }}
                    aria-label={`Question ${idx + 1}${isAnswered ? ', answered' : ''}${
                      isSkipped ? ', skipped' : ''
                    }${isMarked ? ', bookmarked' : ''}`}
                    className={`relative flex h-10 items-center justify-center rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${styleClass} ${
                      isCurrent ? 'ring-2 ring-[#7C3AED] dark:ring-[#00E5FF]' : ''
                    }`}
                  >
                    {idx + 1}
                    {isMarked && (
                      <span
                        aria-hidden="true"
                        className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#FBBF24]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-white/10 dark:text-[#A3AEC2]">
              <div className="flex items-center justify-between">
                <span>Answered</span>
                <span className="font-mono font-semibold tabular-nums text-[#22C55E]">
                  {metrics.completedCount}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Skipped</span>
                <span className="font-mono font-semibold tabular-nums text-[#FBBF24]">
                  {metrics.skippedCount}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Bookmarked</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  {bookmarkedIds.size}
                </span>
              </div>
            </div>

            <p className="mt-4 text-[11px] text-slate-500 dark:text-[#A3AEC2]">
              Shortcuts: Keys 1–4 select · ←/→ navigate · B bookmark · S skip
            </p>

            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(true)}
              className="mt-5 w-full rounded-lg bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]"
            >
              Submit Assessment
            </button>
          </div>
        </aside>
      </div>

      <SubmissionModal
        isOpen={isSubmitModalOpen}
        totalQuestions={questions.length}
        answeredCount={metrics.completedCount}
        skippedCount={metrics.skippedCount}
        bookmarkedCount={bookmarkedIds.size}
        estimatedScore={metrics.estimatedScore}
        onCancel={() => setIsSubmitModalOpen(false)}
        onConfirmSubmit={finalizeAssessment}
      />
    </div>
  );
}
