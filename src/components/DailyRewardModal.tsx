import { useState } from 'react';
import { Flame, Gift, X, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { DAILY_REWARD_SCHEDULE } from '../data/gamificationData';
import { AchievementDefinition, UserProgressState } from '../types/assessment';

interface DailyRewardModalProps {
  isOpen: boolean;
  progress: UserProgressState;
  canClaim: boolean;
  onClaim: () => {
    claimedDay: number;
    xpAwarded: number;
    coinsAwarded: number;
    streakMilestoneXp: number;
    newlyUnlockedAchievements: AchievementDefinition[];
  };
  onClose: () => void;
}

export function DailyRewardModal({
  isOpen,
  progress,
  canClaim,
  onClaim,
  onClose,
}: DailyRewardModalProps) {
  const [claimResult, setClaimResult] = useState<{
    day: number;
    xp: number;
    coins: number;
    milestoneXp: number;
  } | null>(null);

  if (!isOpen) return null;

  const currentCycleDay = canClaim
    ? (progress.dailyClaimDay % 7) + 1
    : progress.dailyClaimDay || 1;

  const handleClaim = () => {
    const res = onClaim();
    if (res.xpAwarded > 0) {
      setClaimResult({
        day: res.claimedDay,
        xp: res.xpAwarded,
        coins: res.coinsAwarded,
        milestoneXp: res.streakMilestoneXp,
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-reward-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#111827]"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FBBF24]/15 text-[#D97706] dark:text-[#FBBF24]">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="daily-reward-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                Daily Login Streak Rewards
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#A3AEC2]">
                Current Streak: <span className="font-mono font-semibold tabular-nums">{progress.currentStreak} days</span> · Longest: <span className="font-mono font-semibold tabular-nums">{progress.longestStreak} days</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close daily rewards"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#182134] dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-2.5 sm:grid-cols-7">
          {DAILY_REWARD_SCHEDULE.map((item) => {
            const isPast = item.day < currentCycleDay || (!canClaim && item.day === currentCycleDay);
            const isToday = canClaim && item.day === currentCycleDay;
            return (
              <div
                key={item.day}
                className={`flex flex-col items-center justify-between rounded-lg border p-3 text-center ${
                  isToday
                    ? 'border-[#7C3AED] bg-[#7C3AED]/10 dark:border-[#00E5FF] dark:bg-[#00E5FF]/10'
                    : isPast
                    ? 'border-[#22C55E]/40 bg-[#22C55E]/10'
                    : 'border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#182134]'
                }`}
              >
                <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-[#A3AEC2]">
                  Day {item.day}
                </span>
                <div className="my-2">
                  {isPast ? (
                    <Check className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
                  ) : (
                    <Gift
                      className={`h-4 w-4 ${
                        item.day === 7
                          ? 'text-[#FBBF24]'
                          : isToday
                          ? 'text-[#7C3AED] dark:text-[#00E5FF]'
                          : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span className="text-[11px] font-bold text-slate-900 dark:text-white">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {claimResult && (
          <div className="mt-5 rounded-lg border border-[#22C55E]/40 bg-[#22C55E]/10 p-3.5 text-center text-sm">
            <p className="font-semibold text-[#22C55E]">
              Day {claimResult.day} Claimed: +{claimResult.xp} XP and +{claimResult.coins} Coins!
            </p>
            {claimResult.milestoneXp > 0 && (
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">
                Streak Milestone Bonus: +{claimResult.milestoneXp} XP
              </p>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-[#A3AEC2] dark:hover:bg-[#182134]"
          >
            Close
          </button>
          {canClaim && !claimResult && (
            <button
              type="button"
              onClick={handleClaim}
              className="rounded-lg bg-[#7C3AED] px-5 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]"
            >
              Claim Day {currentCycleDay} Reward
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
