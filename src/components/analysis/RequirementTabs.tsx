import { useMemo, useState } from 'react';
import { Slash } from 'lucide-react';
import { RequirementCategory, RequirementItem, SourceSpan } from '../../types/briefready';
import { SlidingCartridgeRack, CartridgeItem } from '../hardware/SlidingCartridgeRack';
import { RequirementCard } from './RequirementCard';
import { EmptyState } from '../common/EmptyState';

interface RequirementTabsProps {
  requirements: RequirementItem[];
  activeSpan: SourceSpan | null;
  onFocusSpan: (span: SourceSpan, title: string) => void;
}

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

  const cartridges: CartridgeItem[] = [
    {
      id: 'confirmed',
      slotCode: 'C1',
      label: 'Confirmed',
      badge: counts.confirmed,
      accent: 'emerald',
    },
    {
      id: 'unclear',
      slotCode: 'U2',
      label: 'Unclear',
      badge: counts.unclear,
      accent: 'amber',
    },
    {
      id: 'contradiction',
      slotCode: 'X3',
      label: 'Contradictions',
      badge: counts.contradiction,
      accent: 'crimson',
    },
    {
      id: 'out_of_scope',
      slotCode: 'O4',
      label: 'Out of Scope',
      badge: counts.out_of_scope,
      accent: 'cyan',
    },
  ];

  const filtered = useMemo(
    () => requirements.filter((r) => r.category === activeTab),
    [requirements, activeTab]
  );

  return (
    <div className="space-y-4">
      <SlidingCartridgeRack
        items={cartridges}
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as RequirementCategory)}
        layoutId="analysis-req-cartridge"
      />

      {filtered.length === 0 ? (
        activeTab === 'out_of_scope' ? (
          <EmptyState
            icon={Slash}
            code="OUT_OF_SCOPE_GUARDRAIL"
            title="No explicit exclusions stated in client request."
            description="No explicit exclusions stated in client request. Add confirmed exclusions manually or confirm with client."
          />
        ) : (
          <EmptyState
            code={`NO_${activeTab.toUpperCase()}`}
            title={`No ${activeTab.replace('_', ' ')} items in this analysis`}
            description="BriefReady never fabricates items to fill empty categories. Only evidence extracted from the client text appears here."
          />
        )
      ) : (
        <div className="space-y-3">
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
