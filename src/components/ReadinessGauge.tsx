import { motion } from 'motion/react';

interface ReadinessGaugeProps {
  label: string;
  value: number;
  size?: number;
  accentColor?: string;
}

export function ReadinessGauge({
  label,
  value,
  size = 112,
  accentColor = '#7C3AED',
}: ReadinessGaugeProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#111827]">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-200 dark:text-white/10"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={accentColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
            {clamped}%
          </span>
        </div>
      </div>
      <p className="mt-3 text-center text-xs font-medium text-slate-600 dark:text-[#A3AEC2]">
        {label}
      </p>
    </div>
  );
}
