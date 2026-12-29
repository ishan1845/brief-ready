export type LedColor = 'emerald' | 'amber' | 'crimson' | 'cyan' | 'muted';

interface LedBadgeProps {
  label: string;
  color?: LedColor;
  pulse?: boolean;
  size?: 'xs' | 'sm';
  className?: string;
}

const COLOR_MAP: Record<
  LedColor,
  { dot: string; text: string; border: string; bg: string }
> = {
  emerald: {
    dot: 'bg-signal-emerald shadow-led-emerald',
    text: 'text-[#15803d]',
    border: 'border-signal-emerald/35',
    bg: 'bg-signal-emerald/10',
  },
  amber: {
    dot: 'bg-signal-amber shadow-led-amber',
    text: 'text-[#b45309]',
    border: 'border-signal-amber/40',
    bg: 'bg-signal-amber/10',
  },
  crimson: {
    dot: 'bg-signal-crimson shadow-led-crimson',
    text: 'text-[#b91c1c]',
    border: 'border-signal-crimson/40',
    bg: 'bg-signal-crimson/10',
  },
  cyan: {
    dot: 'bg-signal-orange shadow-led-orange',
    text: 'text-[#c23b1c]',
    border: 'border-signal-orange/35',
    bg: 'bg-signal-orange/10',
  },
  muted: {
    dot: 'bg-ink-dim',
    text: 'text-ink-muted',
    border: 'border-chassis-600',
    bg: 'bg-chassis-850',
  },
};

export function LedBadge({
  label,
  color = 'cyan',
  pulse = false,
  size = 'sm',
  className = '',
}: LedBadgeProps) {
  const styles = COLOR_MAP[color];
  const pad = size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[10px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[3px] border font-mono font-medium uppercase tracking-[0.13em] whitespace-nowrap ${styles.border} ${styles.bg} ${styles.text} ${pad} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot} ${
          pulse ? 'animate-led-pulse' : ''
        }`}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}
