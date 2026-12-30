import { AlertTriangle, CheckCircle2, Quote } from 'lucide-react';
import { ScopeRisk, SourceSpan } from '../../types/briefready';

interface RiskRadarCardProps {
  risks: ScopeRisk[];
  onFocusSpan?: (span: SourceSpan) => void;
}

export function RiskRadarCard({ risks, onFocusSpan }: RiskRadarCardProps) {
  return (
    <section className="bento-card">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink-primary">Scope Risk Radar</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Potential blockers, vague terms, and missing details found in the client text.
          </p>
        </div>
        <span className={risks.length === 0 ? 'pill-confirmed' : 'pill-unclear'}>
          {risks.length === 0 ? 'All clear' : `${risks.length} flagged`}
        </span>
      </div>

      {risks.length === 0 ? (
        <div className="flex items-center gap-3 rounded-[16px] bg-[#DCFCE7]/60 p-4 text-sm font-medium text-[#15803D]">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>No high-risk ambiguities or conflicts were detected in this message.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {risks.map((risk) => {
            const isHigh = risk.severity === 'critical' || risk.severity === 'high';
            return (
              <div
                key={risk.id}
                className="flex flex-col justify-between rounded-[18px] border border-line-subtle bg-cloud-50 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize text-ink-secondary">
                      <AlertTriangle
                        className={`h-3.5 w-3.5 ${
                          isHigh ? 'text-[#B91C1C]' : 'text-[#92400E]'
                        }`}
                      />
                      {risk.category.replace('_', ' ')}
                    </span>
                    <span className={isHigh ? 'pill-missing' : 'pill-unclear'}>
                      {risk.severity}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-ink-primary">{risk.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                    {risk.description}
                  </p>
                  {risk.mitigation && (
                    <p className="mt-2.5 rounded-[12px] bg-sunshine-soft px-3 py-2 text-xs text-graphite-900">
                      <strong>Tip:</strong> {risk.mitigation}
                    </p>
                  )}
                </div>

                {risk.source_span && onFocusSpan && (
                  <button
                    type="button"
                    onClick={() => onFocusSpan(risk.source_span!)}
                    className="mt-3 inline-flex items-center gap-1.5 self-start rounded-full border border-line-subtle bg-white px-3 py-1.5 text-xs font-semibold text-ink-primary transition-colors hover:bg-sunshine-soft"
                  >
                    <Quote className="h-3 w-3" />
                    <span>Show quote</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
