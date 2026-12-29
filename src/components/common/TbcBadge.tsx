import { TBC_SENTINEL } from '../../types/briefready';

interface TbcBadgeProps {
  value?: string | null;
  className?: string;
}

export function TbcBadge({ value, className = '' }: TbcBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[3px] border border-dashed border-signal-amber/55 bg-signal-amber/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#b45309] ${className}`}
      title="Explicitly unresolved field — never assumed or fabricated"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-signal-amber" aria-hidden="true" />
      <span>{value && value.trim() ? value : TBC_SENTINEL}</span>
    </span>
  );
}
