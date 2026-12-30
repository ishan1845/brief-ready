import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, HelpCircle, Quote, Slash } from 'lucide-react';
import { RequirementItem, SourceSpan } from '../../types/briefready';

interface RequirementCardProps {
  item: RequirementItem;
  isSelected?: boolean;
  onFocusSpan: (span: SourceSpan, title: string) => void;
  actions?: React.ReactNode;
}

const META: Record<
  RequirementItem['category'],
  { label: string; pill: string; icon: React.ComponentType<{ className?: string }> }
> = {
  confirmed: { label: 'Confirmed', pill: 'pill-confirmed', icon: CheckCircle2 },
  unclear: { label: 'Unclear', pill: 'pill-unclear', icon: HelpCircle },
  contradiction: { label: 'Conflict', pill: 'pill-missing', icon: AlertTriangle },
  out_of_scope: { label: 'Out of Scope', pill: 'pill-neutral', icon: Slash },
};

export function RequirementCard({
  item,
  isSelected = false,
  onFocusSpan,
  actions,
}: RequirementCardProps) {
  const meta = META[item.category];
  const Icon = meta.icon;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={`rounded-[22px] border bg-white p-5 transition-all ${
        isSelected
          ? 'border-graphite-900 shadow-bento-hover ring-4 ring-sunshine/35'
          : 'border-line-subtle shadow-bento hover:border-line-strong hover:shadow-bento-hover'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={meta.pill}>
            <Icon className="h-3.5 w-3.5" />
            <span>{meta.label}</span>
          </span>
          <span className="pill-neutral capitalize">{item.priority} priority</span>
          {item.is_manual && (
            <span className="rounded-full bg-sunshine-soft px-2.5 py-0.5 text-xs font-semibold text-graphite-900">
              Added manually
            </span>
          )}
        </div>
        {actions}
      </div>

      <h3 className="mt-3 text-base font-bold text-ink-primary">{item.title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{item.description}</p>

      {item.source_span && (
        <button
          type="button"
          onClick={() => onFocusSpan(item.source_span!, item.title)}
          className="mt-3.5 w-full rounded-[14px] bg-sunshine-soft/80 p-3 text-left transition-colors hover:bg-sunshine-soft"
        >
          <div className="mb-1 flex items-center justify-between gap-2 text-xs font-semibold text-graphite-900">
            <span className="inline-flex items-center gap-1.5">
              <Quote className="h-3.5 w-3.5 text-[#92400E]" />
              <span>Original wording</span>
            </span>
            <span className="font-mono text-[11px] text-ink-secondary tabular-nums">
              [{item.source_span.start_index}:{item.source_span.end_index}] · Highlight
            </span>
          </div>
          <p className="text-sm italic text-graphite-900/85">“{item.source_span.quote}”</p>
        </button>
      )}

      {item.conflicting_span && (
        <button
          type="button"
          onClick={() => onFocusSpan(item.conflicting_span!, `${item.title} (Conflict)`)}
          className="mt-2 w-full rounded-[14px] bg-[#FEE2E2]/70 p-3 text-left transition-colors hover:bg-[#FEE2E2]"
        >
          <div className="mb-1 flex items-center justify-between gap-2 text-xs font-semibold text-[#B91C1C]">
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Conflicting quote</span>
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              [{item.conflicting_span.start_index}:{item.conflicting_span.end_index}]
            </span>
          </div>
          <p className="text-sm italic text-[#7F1D1D]">
            “{item.conflicting_span.quote}”
          </p>
        </button>
      )}
    </motion.article>
  );
}
