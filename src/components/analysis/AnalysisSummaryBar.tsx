import { Link } from 'react-router-dom';
import { ArrowRight, FileDown } from 'lucide-react';
import { AnalysisSummary } from '../../types/briefready';
import { ReadinessMeter } from '../common/ReadinessMeter';

interface AnalysisSummaryBarProps {
  projectId: string;
  summary: AnalysisSummary;
}

export function AnalysisSummaryBar({ projectId, summary }: AnalysisSummaryBarProps) {
  const stats = [
    {
      label: 'Confirmed',
      value: summary.confirmed_count,
      cls: 'text-[#15803d] border-signal-emerald/35 bg-signal-emerald/10',
    },
    {
      label: 'Unclear',
      value: summary.unclear_count,
      cls: 'text-[#b45309] border-signal-amber/35 bg-signal-amber/10',
    },
    {
      label: 'Contradictions',
      value: summary.contradiction_count,
      cls: 'text-[#b91c1c] border-signal-crimson/35 bg-signal-crimson/10',
    },
    {
      label: 'Out of Scope',
      value: summary.out_of_scope_count,
      cls: 'text-ink-secondary border-chassis-600 bg-white',
    },
    {
      label: 'TBC Fields',
      value: summary.tbc_fields_count,
      cls: 'text-[#b45309] border-dashed border-signal-amber/40 bg-signal-amber/[0.06]',
    },
  ];

  return (
    <div className="chassis-panel p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          {stats.map((s) => (
            <div
              key={s.label}
              className={`rounded-[3px] border px-3 py-2 font-mono ${s.cls}`}
            >
              <div className="text-[9px] uppercase tracking-[0.14em] opacity-80">
                {s.label}
              </div>
              <div className="mt-0.5 text-lg font-semibold leading-none">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <ReadinessMeter score={summary.readiness_score} size="md" className="w-44" />

          <div className="flex items-center gap-2">
            <Link to={`/exports/${projectId}`} className="tactile-btn py-2 text-[10px]">
              <FileDown className="h-3.5 w-3.5" />
              <span>Export</span>
            </Link>
            <Link to={`/brief/${projectId}`} className="tactile-btn-primary py-2 text-[10px]">
              <span>Open Brief Studio</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
