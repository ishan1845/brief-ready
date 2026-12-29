import { useState } from 'react';
import { Plus, Slash, Trash2 } from 'lucide-react';
import { RequirementItem } from '../../types/briefready';
import { HardwareCard } from '../hardware/HardwareCard';
import { LedBadge } from '../hardware/LedBadge';
import { EmptyState } from '../common/EmptyState';

interface ScopeOfWorkBoardProps {
  requirements: RequirementItem[];
  onAddExclusion: (title: string, description: string) => void;
  onRemoveExclusion: (id: string) => void;
}

export function ScopeOfWorkBoard({
  requirements,
  onAddExclusion,
  onRemoveExclusion,
}: ScopeOfWorkBoardProps) {
  const inScope = requirements.filter((r) => r.category === 'confirmed');
  const pending = requirements.filter(
    (r) => r.category === 'unclear' || r.category === 'contradiction'
  );
  const outOfScope = requirements.filter((r) => r.category === 'out_of_scope');

  const [exclTitle, setExclTitle] = useState('');
  const [exclDesc, setExclDesc] = useState('');

  const handleAdd = () => {
    if (exclTitle.trim().length < 3) return;
    onAddExclusion(
      exclTitle.trim(),
      exclDesc.trim() || 'Manually confirmed exclusion added by project owner.'
    );
    setExclTitle('');
    setExclDesc('');
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      {/* Column 1: In Scope */}
      <HardwareCard
        code="IN"
        title="Confirmed In Scope"
        accent="emerald"
        headerRight={<LedBadge label={`${inScope.length}`} color="emerald" size="xs" />}
      >
        <div className="space-y-2">
          {inScope.length === 0 ? (
            <p className="recessed-oled p-3 font-mono text-[11px] text-ink-dim">
              No confirmed in-scope items yet.
            </p>
          ) : (
            inScope.map((item) => (
              <div key={item.id} className="recessed-oled p-3">
                <div className="text-xs font-medium text-ink-primary">{item.title}</div>
                <p className="mt-1 line-clamp-2 text-[11px] text-ink-muted">
                  {item.description}
                </p>
              </div>
            ))
          )}
        </div>
      </HardwareCard>

      {/* Column 2: Pending / Unresolved */}
      <HardwareCard
        code="TBC"
        title="Pending Client Decision"
        accent="amber"
        headerRight={<LedBadge label={`${pending.length}`} color="amber" size="xs" />}
      >
        <div className="space-y-2">
          {pending.length === 0 ? (
            <p className="recessed-oled p-3 font-mono text-[11px] text-ink-dim">
              No pending scope items.
            </p>
          ) : (
            pending.map((item) => (
              <div
                key={item.id}
                className={`recessed-oled p-3 ${
                  item.category === 'contradiction' ? 'border-signal-crimson/40' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-ink-primary">{item.title}</span>
                  <span className="font-mono text-[9px] uppercase text-[#b45309]">
                    {item.category === 'contradiction' ? 'Conflict' : 'Unclear'}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-ink-muted">
                  {item.description}
                </p>
              </div>
            ))
          )}
        </div>
      </HardwareCard>

      {/* Column 3: Out of Scope (Strict Epistemic Guardrail) */}
      <HardwareCard
        code="OUT"
        title="Out of Scope (Explicit Only)"
        subtitle="Never auto-classified from unmentioned features."
        accent="none"
        headerRight={<LedBadge label={`${outOfScope.length}`} color="muted" size="xs" />}
      >
        <div className="space-y-3">
          {outOfScope.length === 0 ? (
            <EmptyState
              icon={Slash}
              code="STRICT_EXCLUSION_RULE"
              title="No explicit exclusions stated"
              description="No explicit exclusions stated in client request. Add confirmed exclusions manually or confirm with client."
              className="py-6"
            />
          ) : (
            <div className="space-y-2">
              {outOfScope.map((item) => (
                <div key={item.id} className="recessed-oled p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-ink-primary">
                      {item.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveExclusion(item.id)}
                      className="text-ink-dim transition-colors hover:text-[#b91c1c]"
                      aria-label={`Remove exclusion ${item.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-muted">{item.description}</p>
                  {item.is_manual && (
                    <span className="mt-1.5 inline-block font-mono text-[9px] uppercase text-[#c23b1c]">
                      Manually Confirmed Exclusion
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Manual exclusion form */}
          <div className="border-t border-chassis-700/80 pt-3">
            <div className="telemetry-label mb-2">Add Confirmed Exclusion Manually</div>
            <div className="space-y-2">
              <input
                type="text"
                value={exclTitle}
                onChange={(e) => setExclTitle(e.target.value)}
                placeholder="e.g. Native iOS/Android app"
                className="hardware-input"
              />
              <input
                type="text"
                value={exclDesc}
                onChange={(e) => setExclDesc(e.target.value)}
                placeholder="Confirmation note or source"
                className="hardware-input"
              />
              <button
                type="button"
                onClick={handleAdd}
                disabled={exclTitle.trim().length < 3}
                className="tactile-btn w-full py-1.5 text-[10px]"
              >
                <Plus className="h-3 w-3" />
                <span>Add Explicit Exclusion</span>
              </button>
            </div>
          </div>
        </div>
      </HardwareCard>
    </div>
  );
}
