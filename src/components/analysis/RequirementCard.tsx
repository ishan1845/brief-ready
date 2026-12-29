import { motion } from 'framer-motion';
import { AlertOctagon, CheckCircle2, Crosshair, HelpCircle, Slash } from 'lucide-react';
import { RequirementItem, SourceSpan } from '../../types/briefready';
import { LedBadge, LedColor } from '../hardware/LedBadge';
import { formatSpanBadge } from '../../utils/readiness';

interface RequirementCardProps {
  item: RequirementItem;
  isSelected?: boolean;
  onFocusSpan: (span: SourceSpan, title: string) => void;
  actions?: React.ReactNode;
}

const CATEGORY_META: Record<
  RequirementItem['category'],
  { label: string; color: LedColor; icon: React.ComponentType<{ className?: string }> }
> = {
  confirmed: { label: 'CONFIRMED', color: 'emerald', icon: CheckCircle2 },
  unclear: { label: 'UNCLEAR', color: 'amber', icon: HelpCircle },
  contradiction: { label: 'CONTRADICTION', color: 'crimson', icon: AlertOctagon },
  out_of_scope: { label: 'OUT OF SCOPE', color: 'muted', icon: Slash },
};

export function RequirementCard({
  item,
  isSelected = false,
  onFocusSpan,
  actions,
}: RequirementCardProps) {
  const meta = CATEGORY_META[item.category];
  const Icon = meta.icon;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`rounded-[6px] border p-4 shadow-chassis transition-all ${
        isSelected
          ? 'border-signal-orange bg-white ring-1 ring-signal-orange/25'
          : 'border-chassis-700 bg-chassis-800 hover:border-chassis-500 hover:bg-white'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <LedBadge label={meta.label} color={meta.color} size="xs" />
          <span className="rounded-[2px] border border-chassis-700 bg-chassis-900 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-secondary">
            {item.priority}
          </span>
          {item.is_manual && (
            <span className="rounded-[2px] border border-signal-orange/35 bg-signal-orange/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#c23b1c]">
              Manual
            </span>
          )}
        </div>
        {actions}
      </div>

      <div className="mt-2.5 flex items-start gap-2">
        <Icon
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            item.category === 'confirmed'
              ? 'text-signal-emerald'
              : item.category === 'unclear'
                ? 'text-signal-amber'
                : item.category === 'contradiction'
                  ? 'text-signal-crimson'
                  : 'text-ink-muted'
          }`}
        />
        <div className="min-w-0 flex-1">
          <h4 className="font-display text-sm font-semibold text-ink-primary">
            {item.title}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
            {item.description}
          </p>
        </div>
      </div>

      {item.source_span && (
        <button
          type="button"
          onClick={() => onFocusSpan(item.source_span!, item.title)}
          className="mt-3 w-full rounded-[4px] border border-chassis-700 bg-chassis-900 p-2.5 text-left transition-colors hover:border-signal-orange/60 hover:bg-white"
        >
          <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[10px] font-medium text-[#c23b1c]">
            <span className="inline-flex items-center gap-1">
              <Crosshair className="h-3 w-3" />
              <span>Evidence Span {formatSpanBadge(item.source_span.start_index, item.source_span.end_index)}</span>
            </span>
            <span className="text-[9px] uppercase text-ink-dim">Highlight ↗</span>
          </div>
          <p className="font-mono text-[11px] italic text-ink-secondary">
            “{item.source_span.quote}”
          </p>
        </button>
      )}

      {item.conflicting_span && (
        <button
          type="button"
          onClick={() => onFocusSpan(item.conflicting_span!, `${item.title} (Conflict)`)}
          className="mt-2 w-full rounded-[4px] border border-signal-crimson/40 bg-[#fef2f2] p-2.5 text-left transition-colors hover:border-signal-crimson"
        >
          <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[10px] font-medium text-[#b91c1c]">
            <span className="inline-flex items-center gap-1">
              <AlertOctagon className="h-3 w-3" />
              <span>
                Conflicting Quote{' '}
                {formatSpanBadge(
                  item.conflicting_span.start_index,
                  item.conflicting_span.end_index
                )}
              </span>
            </span>
            <span className="text-[9px] uppercase text-ink-dim">Highlight ↗</span>
          </div>
          <p className="font-mono text-[11px] italic text-ink-secondary">
            “{item.conflicting_span.quote}”
          </p>
        </button>
      )}
    </motion.article>
  );
}
