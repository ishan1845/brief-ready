import { CheckCircle2, Quote, Undo2 } from 'lucide-react';
import { RequirementItem } from '../../types/briefready';
import { EmptyState } from '../common/EmptyState';

interface ConfirmedRequirementsCardProps {
  requirements: RequirementItem[];
  onDemoteToUnclear: (id: string) => void;
}

export function ConfirmedRequirementsCard({
  requirements,
  onDemoteToUnclear,
}: ConfirmedRequirementsCardProps) {
  const confirmed = requirements.filter((r) => r.category === 'confirmed');

  return (
    <section className="bento-card">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink-primary">Confirmed Requirements</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Confirmed = explicitly asked by client and backed by their original wording.
          </p>
        </div>
        <span className="pill-confirmed tabular-nums">{confirmed.length} locked</span>
      </div>

      {confirmed.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No confirmed requirements yet"
          description="Only items backed by clear client evidence belong here. Check Pending Decisions to confirm unclear items."
        />
      ) : (
        <div className="space-y-3.5">
          {confirmed.map((item) => (
            <div
              key={item.id}
              className="rounded-[18px] border border-line-subtle bg-cloud-50 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" />
                  <div>
                    <h3 className="text-sm font-bold text-ink-primary">{item.title}</h3>
                    <p className="mt-1 text-sm text-ink-secondary">{item.description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onDemoteToUnclear(item.id)}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  <span>Move to Unclear</span>
                </button>
              </div>

              {item.source_span && (
                <div className="mt-3 flex items-start gap-2 rounded-[12px] bg-[#DCFCE7]/55 px-3 py-2 text-xs text-[#14532D]">
                  <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="italic">
                    “{item.source_span.quote}”{' '}
                    <span className="not-italic font-mono text-[11px] opacity-75">
                      [{item.source_span.start_index}:{item.source_span.end_index}]
                    </span>
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
