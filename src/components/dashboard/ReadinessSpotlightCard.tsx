import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldAlert } from 'lucide-react';
import { DashboardMetrics } from '../../types/briefready';
import { ReadinessBar } from '../common/ReadinessBar';

interface ReadinessSpotlightCardProps {
  metrics?: DashboardMetrics;
  isLoading: boolean;
}

export function ReadinessSpotlightCard({
  metrics,
  isLoading,
}: ReadinessSpotlightCardProps) {
  const avg = Math.round(metrics?.avg_readiness_score ?? 0);
  const contradictions = metrics?.open_contradictions ?? 0;

  return (
    <div className="bento-card-dark flex flex-col justify-between gap-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-graphite-800 px-3 py-1 text-xs font-semibold text-sunshine">
            Workspace Spotlight
          </span>
          <h2 className="mt-3 text-lg font-bold text-white">Average Brief Readiness</h2>
          <p className="mt-1 text-sm text-white/60">
            How clear and quote-backed your client requests are before you quote or build.
          </p>
        </div>

        <Link
          to="/analysis"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sunshine text-graphite-900 transition-transform hover:scale-105"
          aria-label="Start new analysis"
        >
          <ArrowUpRight className="h-5 w-5" />
        </Link>
      </div>

      {isLoading ? (
        <div className="h-12 w-32 animate-pulse rounded-full bg-graphite-800" />
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="text-5xl font-extrabold tracking-tight text-white tabular-nums">
            {avg}
            <span className="text-2xl text-sunshine">%</span>
          </div>
          {contradictions > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEE2E2]/15 px-3 py-1.5 text-xs font-semibold text-[#FCA5A5]">
              <ShieldAlert className="h-3.5 w-3.5" />
              {contradictions} conflict{contradictions === 1 ? '' : 's'} to resolve
            </span>
          )}
        </div>
      )}

      <ReadinessBar score={avg} size="lg" tone="dark" showLabel={false} />
    </div>
  );
}
