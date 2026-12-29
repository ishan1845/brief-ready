import { CheckCircle2, ArrowRightCircle, Quote } from 'lucide-react';
import { RequirementItem, SourceSpan } from '../../types/briefready';
import { HardwareCard } from '../hardware/HardwareCard';
import { LedBadge } from '../hardware/LedBadge';
import { EmptyState } from '../common/EmptyState';
import { formatSpanBadge } from '../../utils/readiness';

interface ConfirmedRequirementsListProps {
  requirements: RequirementItem[];
  onDemoteToUnclear: (id: string) => void;
  onFocusSpan?: (span: SourceSpan, title: string) => void;
}

export function ConfirmedRequirementsList({
  requirements,
  onDemoteToUnclear,
  onFocusSpan,
}: ConfirmedRequirementsListProps) {
  const confirmed = requirements.filter((r) => r.category === 'confirmed');

  return (
    <HardwareCard
      code="CNF-01"
      title="Confirmed Requirements"
      subtitle="Verified commitments anchored to verbatim quotes from client text"
      accent="emerald"
      headerRight={
        <LedBadge label={`${confirmed.length} LOCKED`} color="emerald" size="xs" />
      }
    >
      {confirmed.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          code="ZERO_CONFIRMED"
          title="No confirmed requirements locked yet"
          description="Only items backed by clear client evidence belong here. Review Unclear items or re-run analysis with fuller client notes."
        />
      ) : (
        <div className="space-y-3">
          {confirmed.map((item) => (
            <div
              key={item.id}
              className="recessed-oled flex flex-col gap-2.5 p-3.5 transition-colors hover:border-signal-emerald/40"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#15803d]" />
                  <h4 className="font-display text-sm font-semibold text-ink-primary">
                    {item.title}
                  </h4>
                  <span className="rounded-[2px] border border-chassis-600 bg-chassis-900 px-1.5 py-0.5 font-mono text-[9px] uppercase text-ink-muted">
                    {item.priority}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onDemoteToUnclear(item.id)}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-chassis-600 bg-chassis-900 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-muted transition-colors hover:border-signal-amber/50 hover:text-[#b45309]"
                  title="Move back to Unclear / Pending Decisions"
                >
                  <ArrowRightCircle className="h-3 w-3" />
                  <span>Mark Unclear</span>
                </button>
              </div>

              <p className="text-xs leading-relaxed text-ink-secondary">
                {item.description}
              </p>

              {item.source_span && (
                <button
                  type="button"
                  onClick={() => onFocusSpan?.(item.source_span!, item.title)}
                  className="flex items-start gap-2 rounded-[2px] border border-signal-emerald/20 bg-signal-emerald/[0.04] px-2.5 py-2 text-left transition-colors hover:border-signal-emerald/50"
                >
                  <Quote className="mt-0.5 h-3 w-3 shrink-0 text-[#15803d]" />
                  <div className="min-w-0 font-mono text-[10px]">
                    <span className="text-[#15803d]">
                      {formatSpanBadge(
                        item.source_span.start_index,
                        item.source_span.end_index
                      )}
                    </span>{' '}
                    <span className="italic text-ink-secondary">
                      “{item.source_span.quote}”
                    </span>
                  </div>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </HardwareCard>
  );
}
