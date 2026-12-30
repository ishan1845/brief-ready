import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Slash } from 'lucide-react';
import { RequirementCategory, RequirementItem, SourceSpan } from '../../types/briefready';
import { RequirementCard } from './RequirementCard';
import { EmptyState } from '../common/EmptyState';

interface RequirementTabsProps {
  requirements: RequirementItem[];
  activeSpan: SourceSpan | null;
  onFocusSpan: (span: SourceSpan, title: string) => void;
}

const TAB_HELP: Record<RequirementCategory, string> = {
  confirmed: 'Confirmed = explicitly asked by client',
  unclear: 'Unclear = vague words like “modern”, “maybe”, or “ASAP”',
  contradiction: 'Conflicts = two statements that disagree with each other',
  out_of_scope: 'Out of Scope = only exclusions the client stated directly',
};

export function RequirementTabs({
  requirements,
  activeSpan,
  onFocusSpan,
}: RequirementTabsProps) {
  const [activeTab, setActiveTab] = useState<RequirementCategory>('confirmed');

  const counts = useMemo(
    () => ({
      confirmed: requirements.filter((r) => r.category === 'confirmed').length,
      unclear: requirements.filter((r) => r.category === 'unclear').length,
      contradiction: requirements.filter((r) => r.category === 'contradiction').length,
      out_of_scope: requirements.filter((r) => r.category === 'out_of_scope').length,
    }),
    [requirements]
  );

  const tabs: Array<{ id: RequirementCategory; label: string; count: number }> = [
    { id: 'confirmed', label: 'Confirmed', count: counts.confirmed },
    { id: 'unclear', label: 'Unclear', count: counts.unclear },
    { id: 'contradiction', label: 'Conflicts', count: counts.contradiction },
    { id: 'out_of_scope', label: 'Out of Scope', count: counts.out_of_scope },
  ];

  const filtered = useMemo(
    () => requirements.filter((r) => r.category === activeTab),
    [requirements, activeTab]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-[24px] border border-line-subtle bg-white p-2 shadow-bento">
        <div className="flex flex-wrap gap-1.5" role="tablist">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-ink-secondary hover:bg-cloud-100 hover:text-ink-primary'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="analysis-bento-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-graphite-900"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                      isActive
                        ? 'bg-sunshine text-graphite-900'
                        : 'bg-cloud-200 text-ink-secondary'
                    }`}
                  >
                    {tab.count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="px-3 pb-1 pt-2 text-xs text-ink-secondary">{TAB_HELP[activeTab]}</p>
      </div>

      {filtered.length === 0 ? (
        activeTab === 'out_of_scope' ? (
          <EmptyState
            icon={Slash}
            title="No exclusions were stated by the client"
            description="No exclusions were stated by the client. Add confirmed exclusions manually or ask the client first."
          />
        ) : (
          <EmptyState
            title={`No ${activeTab.replace('_', ' ')} items found`}
            description="BriefReady never invents items just to fill a tab. Only verified evidence from the client's wording appears here."
          />
        )
      ) : (
        <div className="space-y-3.5">
          {filtered.map((item) => {
            const isSelected = Boolean(
              activeSpan &&
                item.source_span &&
                activeSpan.start_index === item.source_span.start_index &&
                activeSpan.end_index === item.source_span.end_index
            );
            return (
              <RequirementCard
                key={item.id}
                item={item}
                isSelected={isSelected}
                onFocusSpan={onFocusSpan}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
