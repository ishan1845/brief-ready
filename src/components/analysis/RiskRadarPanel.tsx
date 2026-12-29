import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { ScopeRisk, SourceSpan } from '../../types/briefready';
import { HardwareCard } from '../hardware/HardwareCard';
import { LedBadge, LedColor } from '../hardware/LedBadge';
import { formatSpanBadge } from '../../utils/readiness';

interface RiskRadarPanelProps {
  risks: ScopeRisk[];
  onFocusSpan?: (span: SourceSpan) => void;
}

const SEVERITY_COLOR: Record<ScopeRisk['severity'], LedColor> = {
  critical: 'crimson',
  high: 'crimson',
  medium: 'amber',
  low: 'cyan',
};

export function RiskRadarPanel({ risks, onFocusSpan }: RiskRadarPanelProps) {
  return (
    <HardwareCard
      code="RAD-01"
      title="Scope Risk Radar"
      subtitle="Ambiguity, contradiction, budget, and timeline risk signals"
      accent={risks.some((r) => r.severity === 'critical' || r.severity === 'high') ? 'crimson' : 'amber'}
      headerRight={
        <LedBadge
          label={`${risks.length} FLAGS`}
          color={risks.length === 0 ? 'emerald' : 'amber'}
          size="xs"
        />
      }
    >
      {risks.length === 0 ? (
        <div className="recessed-oled flex items-center gap-3 p-4 text-xs text-ink-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#15803d]" />
          <span>No high-confidence scope risks detected in the analyzed text.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {risks.map((risk) => (
            <div key={risk.id} className="recessed-oled flex flex-col justify-between p-3.5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle
                      className={`h-3.5 w-3.5 ${
                        risk.severity === 'critical' || risk.severity === 'high'
                          ? 'text-[#b91c1c]'
                          : 'text-[#b45309]'
                      }`}
                    />
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                      {risk.category.replace('_', ' ')}
                    </span>
                  </div>
                  <LedBadge
                    label={risk.severity}
                    color={SEVERITY_COLOR[risk.severity]}
                    size="xs"
                  />
                </div>

                <h4 className="mt-2 text-sm font-medium text-ink-primary">{risk.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {risk.description}
                </p>

                {risk.mitigation && (
                  <p className="mt-2 border-l-2 border-signal-orange/40 pl-2.5 text-[11px] text-ink-muted">
                    <span className="font-mono uppercase text-[#c23b1c]">Action:</span>{' '}
                    {risk.mitigation}
                  </p>
                )}
              </div>

              {risk.source_span && onFocusSpan && (
                <button
                  type="button"
                  onClick={() => onFocusSpan(risk.source_span!)}
                  className="mt-3 self-start rounded-[2px] border border-chassis-600 bg-chassis-900 px-2 py-1 font-mono text-[10px] text-[#c23b1c] transition-colors hover:border-signal-orange/60"
                >
                  Jump to span {formatSpanBadge(risk.source_span.start_index, risk.source_span.end_index)}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </HardwareCard>
  );
}
