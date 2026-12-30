import { TBC_SENTINEL } from '../../types/briefready';

interface TbcPillProps {
  value?: string | null;
  className?: string;
}

export function TbcPill({ value, className = '' }: TbcPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E] whitespace-nowrap ${className}`}
      title="Explicitly unresolved field — BriefReady never guesses or invents missing details."
    >
      <span className="h-1.5 w-1.5 rounded-full bg-sunshine" aria-hidden="true" />
      <span>{value && value.trim() ? value : TBC_SENTINEL}</span>
    </span>
  );
}
