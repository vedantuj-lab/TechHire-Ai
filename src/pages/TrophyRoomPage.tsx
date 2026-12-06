import { useState } from 'react';
import { Award, Compass, FileBadge2, Lock, Share2, Shield, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { ACHIEVEMENT_CATALOG, BADGE_CATALOG } from '../data/gamificationData';
import { CAREER_PATHS } from '../data/paths';
import { SharePayload } from '../components/SocialShareModal';
import { IssuedCertificate, UserProgressState } from '../types/assessment';

interface TrophyRoomPageProps {
  ownerName: string;
  progress: UserProgressState;
  onOpenCertificate: (cert: IssuedCertificate) => void;
  onShare: (payload: SharePayload) => void;
}

type MuseumSection = 'all' | 'certificates' | 'badges' | 'trophies' | 'paths';

export function TrophyRoomPage({
  ownerName,
  progress,
  onOpenCertificate,
  onShare,
}: TrophyRoomPageProps) {
  const [section, setSection] = useState<MuseumSection>('all');

  const unlockedBadgeIds = new Set(progress.badges.map((b) => b.id));
  const unlockedAchIds = new Set(progress.achievements.map((a) => a.id));
  const completedPathSet = new Set(progress.completedPathIds);

  const legendaryTrophies = ACHIEVEMENT_CATALOG.filter((a) => a.tier === 'Legendary');
  const tieredMilestones = ACHIEVEMENT_CATALOG.filter((a) => a.tier !== 'Legendary');

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Museum Header */}
      <div className="border-b border-slate-200 pb-8 dark:border-white/10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium text-[#7C3AED] dark:text-[#00E5FF]">
              Curated Engineering Showcase
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              TechHire Trophy Room
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-[#A3AEC2]">
              A virtual museum displaying your earned certifications, rare engineering badges,
              legendary streak trophies, milestone tiers, and completed career paths.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-[#111827]">
            {(
              [
                { id: 'all', label: 'All Exhibits' },
                { id: 'certificates', label: `Certificates (${progress.certificates.length})` },
                { id: 'badges', label: `Badges (${progress.badges.length})` },
                { id: 'trophies', label: `Trophies & Tiers (${progress.achievements.length})` },
                { id: 'paths', label: `Career Paths (${progress.completedPathIds.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  section === tab.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#182134] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Exhibit 1: Earned Certificates */}
      {(section === 'all' || section === 'certificates') && (
        <section className="mt-8">
          <div className="flex items-center gap-2">
            <FileBadge2 className="h-5 w-5 text-[#7C3AED] dark:text-[#00E5FF]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Earned Certificates
            </h2>
          </div>

          {progress.certificates.length === 0 ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-white/10 dark:bg-[#111827] dark:text-[#A3AEC2]">
              No certificates exhibited yet. Complete an assessment track to mint your first
              verified credential.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {progress.certificates.map((cert, i) => (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(i * 0.04, 0.25) }}
                  className="flex flex-col justify-between rounded-xl border border-[#7C3AED]/40 bg-white p-5 dark:bg-[#111827]"
                >
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-[#7C3AED] dark:text-[#00E5FF]">
                      {cert.certificateType} · {cert.id}
                    </p>
                    <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {cert.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-[#A3AEC2]">
                      Score: <span className="font-mono font-semibold">{cert.completionScore}%</span> ·{' '}
                      {cert.skillLevel}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => onOpenCertificate(cert)}
                      className="text-xs font-semibold text-[#7C3AED] hover:underline dark:text-[#00E5FF]"
                    >
                      Inspect & Download PDF
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onShare({
                          kind: 'Certificate',
                          title: cert.title,
                          subtitle: cert.certificateType,
                          metricLabel: 'Verified Score',
                          metricValue: `${cert.completionScore}%`,
                          ownerName: cert.ownerName,
                          verificationId: cert.id,
                        })
                      }
                      aria-label={`Share ${cert.title}`}
                      className="text-slate-500 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white"
                    >
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Exhibit 2: Rare Badges */}
      {(section === 'all' || section === 'badges') && (
        <section className="mt-10">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#00E5FF]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Rare Badges Collection
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BADGE_CATALOG.map((badge) => {
              const unlocked = unlockedBadgeIds.has(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-5 transition-colors ${
                    unlocked
                      ? 'border-[#00E5FF]/50 bg-white dark:bg-[#111827]'
                      : 'border-slate-200 bg-slate-100/60 opacity-60 dark:border-white/10 dark:bg-[#111827]/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-[#7C3AED] dark:text-[#00E5FF]">
                      {badge.rarity}
                    </span>
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() =>
                          onShare({
                            kind: 'Badge',
                            title: badge.title,
                            subtitle: badge.description,
                            metricLabel: 'Rarity',
                            metricValue: badge.rarity,
                            ownerName,
                          })
                        }
                        aria-label={`Share ${badge.title}`}
                        className="text-slate-500 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white"
                      >
                        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    {badge.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {badge.subtitle}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-[#A3AEC2]">
                    {badge.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Exhibit 3: Legendary Trophies & Milestone Tiers */}
      {(section === 'all' || section === 'trophies') && (
        <section className="mt-10 space-y-8">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[#FBBF24]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Legendary Trophies
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {legendaryTrophies.map((t) => {
                const unlocked = unlockedAchIds.has(t.id);
                return (
                  <div
                    key={t.id}
                    className={`rounded-xl border p-5 ${
                      unlocked
                        ? 'border-[#FBBF24]/50 bg-white dark:bg-[#111827]'
                        : 'border-slate-200 bg-slate-100/60 opacity-60 dark:border-white/10 dark:bg-[#111827]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[#D97706] dark:text-[#FBBF24]">
                        +{t.xpBonus} XP
                      </span>
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() =>
                            onShare({
                              kind: 'Achievement',
                              title: t.title,
                              subtitle: t.description,
                              metricLabel: 'Tier',
                              metricValue: t.tier,
                              ownerName,
                            })
                          }
                          aria-label={`Share ${t.title}`}
                          className="text-slate-500 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white"
                        >
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      )}
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                      {t.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-[#A3AEC2]">
                      {t.description}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      {t.criteriaLabel}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[#22C55E]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Milestone Achievement Tiers (Bronze to Diamond)
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {tieredMilestones.map((m) => {
                const unlocked = unlockedAchIds.has(m.id);
                return (
                  <div
                    key={m.id}
                    className={`rounded-xl border p-4 ${
                      unlocked
                        ? 'border-[#22C55E]/50 bg-white dark:bg-[#111827]'
                        : 'border-slate-200 bg-slate-100/60 opacity-60 dark:border-white/10 dark:bg-[#111827]/50'
                    }`}
                  >
                    <p className="font-mono text-[11px] font-semibold text-[#22C55E]">{m.tier}</p>
                    <h3 className="mt-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                      {m.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-[#A3AEC2]">
                      {m.criteriaLabel}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Exhibit 4: Completed Career Paths */}
      {(section === 'all' || section === 'paths') && (
        <section className="mt-10">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-[#7C3AED] dark:text-[#00E5FF]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Completed Career Paths
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CAREER_PATHS.map((path) => {
              const completed = completedPathSet.has(path.id);
              return (
                <div
                  key={path.id}
                  className={`rounded-xl border p-5 ${
                    completed
                      ? 'border-[#22C55E]/50 bg-white dark:bg-[#111827]'
                      : 'border-slate-200 bg-slate-100/60 opacity-65 dark:border-white/10 dark:bg-[#111827]/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-500 dark:text-[#A3AEC2]">
                      {path.steps.length} Stages
                    </span>
                    <span
                      className={`font-semibold ${
                        completed ? 'text-[#22C55E]' : 'text-slate-400'
                      }`}
                    >
                      {completed ? 'Completed' : 'In Progress'}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    {path.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-[#A3AEC2]">
                    Unlocks: {path.unlocks.certificateTitle}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
