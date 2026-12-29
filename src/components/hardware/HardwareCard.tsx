import React from 'react';
import { motion } from 'framer-motion';

interface HardwareCardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  code?: string;
  headerRight?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  showRivets?: boolean;
  accent?: 'none' | 'cyan' | 'emerald' | 'amber' | 'crimson';
  interactive?: boolean;
}

const ACCENT_TOP: Record<NonNullable<HardwareCardProps['accent']>, string> = {
  none: 'bg-transparent',
  cyan: 'bg-signal-orange',
  emerald: 'bg-signal-emerald',
  amber: 'bg-signal-amber',
  crimson: 'bg-signal-crimson',
};

export function HardwareCard({
  children,
  title,
  subtitle,
  code,
  headerRight,
  className = '',
  bodyClassName = 'p-4',
  showRivets = false,
  accent = 'none',
  interactive = false,
}: HardwareCardProps) {
  return (
    <motion.section
      initial={false}
      whileHover={interactive ? { y: -1 } : undefined}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className={`chassis-panel overflow-hidden ${
        interactive ? 'transition-colors hover:border-chassis-500' : ''
      } ${className}`}
    >
      {accent !== 'none' && (
        <div className={`h-[2px] w-full ${ACCENT_TOP[accent]}`} aria-hidden="true" />
      )}

      {showRivets && (
        <>
          <span className="rivet pointer-events-none absolute left-2.5 top-2.5 z-10" aria-hidden="true" />
          <span className="rivet pointer-events-none absolute right-2.5 top-2.5 z-10" aria-hidden="true" />
          <span className="rivet pointer-events-none absolute bottom-2.5 left-2.5 z-10" aria-hidden="true" />
          <span className="rivet pointer-events-none absolute bottom-2.5 right-2.5 z-10" aria-hidden="true" />
        </>
      )}

      {(title || headerRight || code) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-chassis-700 bg-chassis-850 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {code && (
              <span className="rounded-[3px] border border-chassis-600 bg-chassis-950 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary">
                {code}
              </span>
            )}
            <div className="min-w-0">
              {title && (
                <h3 className="truncate font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-primary">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="truncate text-[11px] text-ink-muted">{subtitle}</p>
              )}
            </div>
          </div>
          {headerRight && <div className="flex shrink-0 items-center gap-2">{headerRight}</div>}
        </div>
      )}

      <div className={bodyClassName}>{children}</div>
    </motion.section>
  );
}
