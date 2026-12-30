import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { AnalysisSummary } from '../../types/briefready';
import { ReadinessBar } from '../common/ReadinessBar';

interface SummaryBentoRowProps {
  projectId: string;
  summary: AnalysisSummary;
}

export function SummaryBentoRow({ projectId, summary }: SummaryBentoRowProps) {
  const tiles = [
    {
      label: 'Confirmed',
      hint: 'Explicitly asked',
      value: summary.confirmed_count,
      pill: 'pill-confirmed',
    },
    {
      label: 'Unclear',
      hint: 'Needs clarifying',
      value: summary.unclear_count,
      pill: 'pill-unclear',
    },
    {
      label: 'Conflicts',
      hint: 'Contradictory asks',
      value: summary.contradiction_count,
      pill: 'pill-missing',
    },
    {
      label: 'Missing Fields',
      hint: 'Tagged TBC',
      value: summary.tbc_fields_count,
      pill: 'pill-missing',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-8">
        {tiles.map((t) => (
          <div key={t.label} className="bento-card p-4 sm:p-5">
            <span className={t.pill}>{t.label}</span>
            <div className="mt-3 text-3xl font-extrabold text-ink-primary tabular-nums">
              {t.value}
            </div>
            <p className="mt-1 text-xs text-ink-secondary">{t.hint}</p>
          </div>
        ))}
      </div>

      <div className="bento-card-dark flex flex-col justify-between gap-4 p-5 lg:col-span-4">
        <ReadinessBar score={summary.readiness_score} tone="dark" size="md" />
        <Link to={`/brief/${projectId}`} className="btn-sunshine w-full">
          <span>Continue to Brief Studio</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
