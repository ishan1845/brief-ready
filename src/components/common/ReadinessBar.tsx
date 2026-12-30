import { motion } from 'framer-motion';

interface ReadinessBarProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'light' | 'dark';
  showLabel?: boolean;
  className?: string;
}

export function ReadinessBar({
  score,
  size = 'md',
  tone = 'light',
  showLabel = true,
  className = '',
}: ReadinessBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const height = size === 'sm' ? 'h-2' : size === 'lg' ? 'h-3.5' : 'h-2.5';

  const statusText =
    clamped >= 75 ? 'Ready' : clamped >= 45 ? 'Needs review' : 'Needs clarity';

  const fillColor =
    clamped >= 75
      ? tone === 'dark'
        ? 'bg-sunshine'
        : 'bg-[#15803D]'
      : clamped >= 45
        ? 'bg-sunshine'
        : 'bg-[#DC2626]';

  const trackColor = tone === 'dark' ? 'bg-white/15' : 'bg-cloud-200';
  const labelColor = tone === 'dark' ? 'text-white/70' : 'text-ink-secondary';
  const valueColor =
    tone === 'dark'
      ? 'text-sunshine'
      : clamped >= 75
        ? 'text-[#15803D]'
        : clamped >= 45
          ? 'text-[#92400E]'
          : 'text-[#B91C1C]';

  return (
    <div className={`min-w-[120px] ${className}`}>
      {showLabel && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          <span className={`font-medium ${labelColor}`}>Readiness</span>
          <span className={`font-bold tabular-nums ${valueColor}`}>
            {clamped}% · {statusText}
          </span>
        </div>
      )}

      <div
        className={`w-full overflow-hidden rounded-full ${trackColor} ${height}`}
        aria-label={`Readiness score ${clamped} percent`}
      >
        <motion.div
          initial={false}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={`h-full rounded-full ${fillColor}`}
        />
      </div>
    </div>
  );
}
