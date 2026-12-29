import { Activity, AlertOctagon, FileCheck2, HelpCircle } from 'lucide-react';
import { DashboardMetrics } from '../../types/briefready';
import { HardwareCard } from '../hardware/HardwareCard';

interface OverviewCardsProps {
  metrics?: DashboardMetrics;
  isLoading: boolean;
}

export function OverviewCards({ metrics, isLoading }: OverviewCardsProps) {
  const cards = [
    {
      code: 'M-01',
      label: 'Workspace Projects',
      value: metrics?.total_projects ?? 0,
      sub: `${metrics?.exported_briefs ?? 0} exported to PDF`,
      accent: 'cyan' as const,
      icon: FileCheck2,
      valueClass: 'text-ink-primary',
    },
    {
      code: 'M-02',
      label: 'Avg Readiness',
      value: `${Math.round(metrics?.avg_readiness_score ?? 0)}%`,
      sub: 'Evidence-weighted clarity',
      accent: 'emerald' as const,
      icon: Activity,
      valueClass: 'text-[#15803d]',
    },
    {
      code: 'M-03',
      label: 'Unclear / TBC Items',
      value: metrics?.active_unclear_items ?? 0,
      sub: `${metrics?.total_tbc_fields ?? 0} unresolved brief fields`,
      accent: 'amber' as const,
      icon: HelpCircle,
      valueClass: 'text-[#b45309]',
    },
    {
      code: 'M-04',
      label: 'Open Contradictions',
      value: metrics?.open_contradictions ?? 0,
      sub: 'Require client confirmation',
      accent: 'crimson' as const,
      icon: AlertOctagon,
      valueClass:
        (metrics?.open_contradictions ?? 0) > 0
          ? 'text-[#b91c1c]'
          : 'text-ink-primary',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <HardwareCard key={card.code} accent={card.accent} interactive bodyClassName="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-dim">
                    {card.code}
                  </span>
                  <span className="telemetry-label">{card.label}</span>
                </div>

                {isLoading ? (
                  <div className="mt-2.5 h-8 w-20 animate-pulse rounded-[2px] bg-chassis-700" />
                ) : (
                  <div
                    className={`mt-2 font-mono text-3xl font-semibold tracking-tight ${card.valueClass}`}
                  >
                    {card.value}
                  </div>
                )}

                <p className="mt-1.5 text-[11px] text-ink-muted">{card.sub}</p>
              </div>

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] border border-chassis-700 bg-white text-ink-secondary">
                <Icon className="h-4 w-4" />
              </div>
            </div>
          </HardwareCard>
        );
      })}
    </div>
  );
}
