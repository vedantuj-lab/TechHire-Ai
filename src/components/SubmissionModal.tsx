import { AlertTriangle, X } from 'lucide-react';
import { motion } from 'motion/react';

interface SubmissionModalProps {
  isOpen: boolean;
  totalQuestions: number;
  answeredCount: number;
  skippedCount: number;
  bookmarkedCount: number;
  estimatedScore: number;
  onCancel: () => void;
  onConfirmSubmit: () => void;
}

export function SubmissionModal({
  isOpen,
  totalQuestions,
  answeredCount,
  skippedCount,
  bookmarkedCount,
  estimatedScore,
  onCancel,
  onConfirmSubmit,
}: SubmissionModalProps) {
  if (!isOpen) return null;

  const remainingCount = Math.max(0, totalQuestions - answeredCount - skippedCount);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#111827]"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#7C3AED]/15 text-[#7C3AED] dark:text-[#00E5FF]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="submit-modal-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                Submit Assessment?
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">
                Review your completion summary before grading.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close submission dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#182134] dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Questions Answered</p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#22C55E]">
              {answeredCount} / {totalQuestions}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Questions Skipped</p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#FBBF24]">
              {skippedCount}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Questions Remaining</p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              {remainingCount}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#182134]">
            <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">Estimated Score</p>
            <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#7C3AED] dark:text-[#00E5FF]">
              {estimatedScore}%
            </p>
          </div>
        </div>

        {bookmarkedCount > 0 && (
          <p className="mt-4 text-xs text-[#FBBF24]">
            Note: You have {bookmarkedCount} bookmarked question{bookmarkedCount > 1 ? 's' : ''} marked for review.
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
          >
            Continue Reviewing
          </button>
          <button
            type="button"
            onClick={onConfirmSubmit}
            className="rounded-lg bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
          >
            Confirm & Submit
          </button>
        </div>
      </motion.div>
    </div>
  );
}
