import { Award, Coins, FileBadge2, Shield, Sparkles, Trophy, X } from 'lucide-react';
import { motion } from 'motion/react';
import { AssessmentResult, RewardBreakdown } from '../types/assessment';
import { getNextLevelProgress } from '../utils/gamification';
import { AnimatedCounter } from './AnimatedCounter';
import { ConfettiBurst } from './ConfettiBurst';

interface RewardCelebrationModalProps {
  isOpen: boolean;
  result: AssessmentResult;
  reward: RewardBreakdown;
  currentTotalXp: number;
  onClose: () => void;
}

export function RewardCelebrationModal({
  isOpen,
  result,
  reward,
  currentTotalXp,
  onClose,
}: RewardCelebrationModalProps) {
  if (!isOpen) return null;

  const levelInfo = getNextLevelProgress(currentTotalXp);

  return (
    <>
      <ConfettiBurst active={isOpen} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reward-celebration-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="my-8 w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8 dark:border-white/15 dark:bg-[#111827]"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#7C3AED] dark:text-[#00E5FF]">
                Assessment Completed · {result.trackName}
              </p>
              <h2
                id="reward-celebration-title"
                className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white"
              >
                {reward.leveledUp
                  ? `Level Up! You Reached Level ${reward.newLevel.level}`
                  : 'Rewards & Milestones Earned'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close celebration screen"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#182134] dark:hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Animated Count-Up Reward Cards */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/10 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#7C3AED] dark:text-[#00E5FF]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>XP Earned</span>
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
                <AnimatedCounter value={reward.totalXpEarned} prefix="+" suffix=" XP" />
              </p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-[#A3AEC2]">
                Questions +{reward.questionXp} · Completion +{reward.completionBonusXp}
                {reward.perfectBonusXp > 0 ? ` · Perfect +${reward.perfectBonusXp}` : ''}
              </p>
            </div>

            <div className="rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#D97706] dark:text-[#FBBF24]">
                <Coins className="h-4 w-4" aria-hidden="true" />
                <span>Coins Earned</span>
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
                <AnimatedCounter value={reward.coinsEarned} prefix="+" />
              </p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-[#A3AEC2]">
                Added to your engineering vault
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:col-span-1 dark:border-white/10 dark:bg-[#182134]">
              <div className="flex items-center gap-2 text-xs font-medium text-[#22C55E]">
                <Trophy className="h-4 w-4" aria-hidden="true" />
                <span>Score Achieved</span>
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
                <AnimatedCounter value={result.scorePercentage} suffix="%" />
              </p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-[#A3AEC2]">
                {result.performanceLevel}
              </p>
            </div>
          </div>

          {/* Level Progress Bar */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#182134]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">
                Level {levelInfo.current.level} · {levelInfo.current.title}
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-[#A3AEC2]">
                {levelInfo.next
                  ? `${levelInfo.xpNeededForNext.toLocaleString()} XP to Level ${levelInfo.next.level}`
                  : 'Max Level Reached'}
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${levelInfo.percentToNext}%` }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-[#7C3AED]"
              />
            </div>
          </div>

          {/* Newly Unlocked Badges, Achievements & Certificates */}
          {(reward.newlyUnlockedBadges.length > 0 ||
            reward.newlyUnlockedAchievements.length > 0 ||
            reward.newlyIssuedCertificates.length > 0) && (
            <div className="mt-6 space-y-3">
              {reward.newlyUnlockedBadges.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-[#A3AEC2]">
                    Badges Awarded
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {reward.newlyUnlockedBadges.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center gap-2.5 rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-3 py-2"
                      >
                        <Shield className="h-4 w-4 text-[#00E5FF] shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                            {b.title}
                          </p>
                          <p className="truncate text-[11px] text-slate-600 dark:text-[#A3AEC2]">
                            {b.rarity} · {b.subtitle}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {reward.newlyUnlockedAchievements.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-[#A3AEC2]">
                    Achievements Unlocked
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {reward.newlyUnlockedAchievements.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center gap-2.5 rounded-lg border border-[#22C55E]/30 bg-[#22C55E]/10 px-3 py-2"
                      >
                        <Award className="h-4 w-4 text-[#22C55E] shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                            {a.title}
                          </p>
                          <p className="truncate text-[11px] text-slate-600 dark:text-[#A3AEC2]">
                            {a.tier} · +{a.xpBonus} XP
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {reward.newlyIssuedCertificates.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-[#A3AEC2]">
                    Certificates Issued
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {reward.newlyIssuedCertificates.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center gap-2.5 rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-3 py-2"
                      >
                        <FileBadge2 className="h-4 w-4 text-[#7C3AED] dark:text-[#8B5CF6] shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                            {c.title}
                          </p>
                          <p className="truncate font-mono text-[11px] text-slate-600 dark:text-[#A3AEC2]">
                            {c.id}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-[#7C3AED] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
            >
              Continue to Full Evaluation
            </button>
          </div>
        </motion.div>
      </div>
    </>
  );
}
