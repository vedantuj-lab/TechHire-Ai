import { useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, BookOpen, CheckCircle2, Heart, SkipForward, XCircle } from 'lucide-react';
import { AssessmentResult } from '../types/assessment';

interface ReviewPageProps {
  result: AssessmentResult;
  favoriteIds: string[];
  onToggleFavorite: (questionId: string) => void;
  onBack: () => void;
}

type ReviewFilter = 'all' | 'incorrect' | 'skipped' | 'bookmarked';

export function ReviewPage({ result, favoriteIds, onToggleFavorite, onBack }: ReviewPageProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const filteredRecords = useMemo(() => {
    return result.questionRecords.filter((rec) => {
      if (filter === 'incorrect') return !rec.isCorrect && !rec.isSkipped;
      if (filter === 'skipped') return rec.isSkipped;
      if (filter === 'bookmarked') return rec.isBookmarked;
      return true;
    });
  }, [filter, result.questionRecords]);

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Evaluation Summary</span>
      </button>

      <div className="mt-6 flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-white/10">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Question Review Mode
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#A3AEC2]">
            {result.trackName} · {result.correctAnswers}/{result.totalQuestions} Correct (
            {result.scorePercentage}%)
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-[#111827]">
          {(
            [
              { id: 'all', label: `All (${result.totalQuestions})` },
              { id: 'incorrect', label: `Incorrect (${result.incorrectAnswers})` },
              { id: 'skipped', label: `Skipped (${result.skippedQuestions})` },
              {
                id: 'bookmarked',
                label: `Bookmarked (${result.questionRecords.filter((r) => r.isBookmarked).length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#182134] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredRecords.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-white/10 dark:bg-[#111827]">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
            No questions match this filter
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#A3AEC2]">
            Switch back to All to inspect every question and explanation.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {filteredRecords.map((rec, index) => {
            const isFav = favoriteIds.includes(rec.questionId);
            return (
            <article
              key={rec.questionId}
              className="rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111827]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 dark:text-[#A3AEC2]">
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    Item {index + 1}
                  </span>{' '}
                  · {rec.category} · {rec.difficulty} · {rec.timeSpentSeconds}s spent
                </p>

                <div className="flex items-center gap-3 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(rec.questionId)}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 ${
                      isFav
                        ? 'text-[#EF4444]'
                        : 'text-slate-500 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white'
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                    <span>{isFav ? 'Favorited' : 'Favorite'}</span>
                  </button>
                  {rec.isBookmarked && (
                    <span className="inline-flex items-center gap-1 text-[#FBBF24]">
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      Bookmarked
                    </span>
                  )}
                  {rec.isSkipped ? (
                    <span className="inline-flex items-center gap-1 text-[#FBBF24]">
                      <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                      Skipped
                    </span>
                  ) : rec.isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-[#22C55E]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#EF4444]">
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Incorrect
                    </span>
                  )}
                </div>
              </div>

              <h2 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
                {rec.questionText}
              </h2>

              {rec.codeSnippet && (
                <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs text-slate-100 dark:border-white/10">
                  <code>{rec.codeSnippet}</code>
                </pre>
              )}

              <div className="mt-4 space-y-2">
                {rec.options.map((opt) => {
                  const isCorrectOpt = opt === rec.correctAnswer;
                  const isUserChoice = opt === rec.selectedAnswer;

                  let rowClass =
                    'border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-[#182134] dark:text-slate-300';
                  if (isCorrectOpt) {
                    rowClass =
                      'border-[#22C55E]/50 bg-[#22C55E]/10 text-slate-900 dark:text-white';
                  } else if (isUserChoice && !isCorrectOpt) {
                    rowClass =
                      'border-[#EF4444]/50 bg-[#EF4444]/10 text-slate-900 dark:text-white';
                  }

                  return (
                    <div
                      key={opt}
                      className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm ${rowClass}`}
                    >
                      <span>{opt}</span>
                      <span className="text-xs font-semibold whitespace-nowrap shrink-0">
                        {isCorrectOpt
                          ? isUserChoice
                            ? 'Your Answer · Correct'
                            : 'Correct Answer'
                          : isUserChoice
                          ? 'Your Answer'
                          : ''}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4 dark:border-white/10">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">Explanation</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#A3AEC2]">
                  {rec.explanation}
                </p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#7C3AED] dark:text-[#00E5FF]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Learning Resource: {rec.learningResource}</span>
                </p>
              </div>
            </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
