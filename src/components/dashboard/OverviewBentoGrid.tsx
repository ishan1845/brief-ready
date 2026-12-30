import { motion } from 'framer-motion';
import { AlertTriangle, FileCheck2, FolderKanban, HelpCircle } from 'lucide-react';
import { DashboardMetrics } from '../../types/briefready';
import { ReadinessSpotlightCard } from './ReadinessSpotlightCard';

interface OverviewBentoGridProps {
  metrics?: DashboardMetrics;
  isLoading: boolean;
}

export function OverviewBentoGrid({ metrics, isLoading }: OverviewBentoGridProps) {
  const miniCards = [
    {
      label: 'Active Projects',
      value: metrics?.total_projects ?? 0,
      hint: 'Saved in your guest workspace',
      icon: FolderKanban,
      badgeClass: 'bg-cloud-200 text-graphite-900',
    },
    {
      label: 'Unclear Items',
      value: metrics?.active_unclear_items ?? 0,
      hint: 'Vague asks to confirm with client',
      icon: HelpCircle,
      badgeClass: 'bg-[#FEF3C7] text-[#92400E]',
    },
    {
      label: 'Missing Fields',
      value: metrics?.total_tbc_fields ?? 0,
      hint: 'Honestly tagged “To be confirmed”',
      icon: AlertTriangle,
      badgeClass: 'bg-[#FEE2E2] text-[#B91C1C]',
    },
    {
      label: 'Exported Briefs',
      value: metrics?.exported_briefs ?? 0,
      hint: 'Ready-to-send A4 PDF briefs',
      icon: FileCheck2,
      badgeClass: 'bg-[#DCFCE7] text-[#15803D]',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <ReadinessSpotlightCard metrics={metrics} isLoading={isLoading} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
        {miniCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.05 }}
              className="bento-card flex flex-col justify-between transition-shadow hover:shadow-bento-hover"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-ink-secondary">{card.label}</span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${card.badgeClass}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              {isLoading ? (
                <div className="mt-4 h-9 w-16 animate-pulse rounded-full bg-cloud-200" />
              ) : (
                <div className="mt-3 text-4xl font-extrabold tracking-tight text-ink-primary tabular-nums">
                  {card.value}
                </div>
              )}
              <p className="mt-1.5 text-xs text-ink-secondary">{card.hint}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
