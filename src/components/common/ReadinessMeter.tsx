import { motion } from 'framer-motion';

interface ReadinessMeterProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export function ReadinessMeter({
  score,
  size = 'md',
  showLabel = true,
  className = '',
}: ReadinessMeterProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const status =
    clamped >= 75
      ? { label: 'READY', bar: 'bg-signal-emerald', text: 'text-[#15803d]' }
      : clamped >= 45
        ? { label: 'PARTIAL', bar: 'bg-signal-amber', text: 'text-[#b45309]' }
        : { label: 'FRAGILE', bar: 'bg-signal-crimson', text: 'text-[#b91c1c]' };

  const heightClass = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';
  const segments = 12;
  const activeSegments = Math.round((clamped / 100) * segments);

  return (
    <div className={`min-w-[110px] ${className}`}>
      {showLabel && (
        <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          <span className="text-ink-muted">Readiness</span>
          <span className={`font-semibold ${status.text}`}>
            {clamped}% · {status.label}
          </span>
        </div>
      )}

      <div
        className={`flex gap-[3px] rounded-[3px] border border-chassis-600 bg-chassis-750 p-[3px] shadow-recessed ${
          size === 'lg' ? 'p-1' : ''
        }`}
        aria-label={`Readiness score ${clamped} percent`}
      >
        {Array.from({ length: segments }).map((_, idx) => {
          const lit = idx < activeSegments;
          return (
            <motion.span
              key={idx}
              initial={false}
              animate={{ opacity: lit ? 1 : 0.35 }}
              transition={{ duration: 0.25, delay: idx * 0.02 }}
              className={`flex-1 rounded-[1px] ${heightClass} ${
                lit ? status.bar : 'bg-chassis-500/45'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
