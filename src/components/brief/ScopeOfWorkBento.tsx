import { useState } from 'react';
import { Plus, Slash, Trash2 } from 'lucide-react';
import { RequirementItem } from '../../types/briefready';
import { EmptyState } from '../common/EmptyState';

interface ScopeOfWorkBentoProps {
  requirements: RequirementItem[];
  onAddExclusion: (title: string, description: string) => void;
  onRemoveExclusion: (id: string) => void;
}

export function ScopeOfWorkBento({
  requirements,
  onAddExclusion,
  onRemoveExclusion,
}: ScopeOfWorkBentoProps) {
  const inScope = requirements.filter((r) => r.category === 'confirmed');
  const pending = requirements.filter(
    (r) => r.category === 'unclear' || r.category === 'contradiction'
  );
  const outOfScope = requirements.filter((r) => r.category === 'out_of_scope');

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  const handleAdd = () => {
    if (title.trim().length < 3) return;
    onAddExclusion(title.trim(), desc.trim() || 'Confirmed exclusion added manually.');
    setTitle('');
    setDesc('');
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      {/* In Scope */}
      <div className="bento-card flex flex-col">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-ink-primary">In Scope</h3>
          <span className="pill-confirmed tabular-nums">{inScope.length}</span>
        </div>
        <p className="mb-4 text-xs text-ink-secondary">Confirmed items backed by quotes.</p>
        <div className="space-y-2.5">
          {inScope.length === 0 ? (
            <p className="rounded-[14px] bg-cloud-50 p-4 text-sm text-ink-muted">
              No confirmed in-scope items yet.
            </p>
          ) : (
            inScope.map((item) => (
              <div key={item.id} className="rounded-[14px] bg-cloud-50 p-3.5">
                <div className="text-sm font-bold text-ink-primary">{item.title}</div>
                <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">{item.description}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Pending */}
      <div className="bento-card flex flex-col">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-ink-primary">To Clarify</h3>
          <span className="pill-unclear tabular-nums">{pending.length}</span>
        </div>
        <p className="mb-4 text-xs text-ink-secondary">Hold until the client confirms.</p>
        <div className="space-y-2.5">
          {pending.length === 0 ? (
            <p className="rounded-[14px] bg-cloud-50 p-4 text-sm text-ink-muted">
              Nothing pending — great clarity!
            </p>
          ) : (
            pending.map((item) => (
              <div
                key={item.id}
                className={`rounded-[14px] p-3.5 ${
                  item.category === 'contradiction' ? 'bg-[#FEE2E2]/65' : 'bg-sunshine-soft/65'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-ink-primary">{item.title}</span>
                  <span className={item.category === 'contradiction' ? 'pill-missing' : 'pill-unclear'}>
                    {item.category === 'contradiction' ? 'Conflict' : 'Unclear'}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">{item.description}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Out of Scope (Strict Discipline) */}
      <div className="bento-card flex flex-col">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-ink-primary">Out of Scope</h3>
          <span className="pill-neutral tabular-nums">{outOfScope.length}</span>
        </div>
        <p className="mb-4 text-xs text-ink-secondary">
          Only explicit exclusions stated by the client or added manually.
        </p>

        {outOfScope.length === 0 ? (
          <EmptyState
            icon={Slash}
            title="No exclusions were stated"
            description="No exclusions were stated by the client. Add confirmed exclusions manually or ask the client first."
            className="py-7"
          />
        ) : (
          <div className="space-y-2.5">
            {outOfScope.map((item) => (
              <div key={item.id} className="rounded-[14px] bg-cloud-50 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-bold text-ink-primary">{item.title}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveExclusion(item.id)}
                    className="rounded-full p-1 text-ink-muted hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                    aria-label={`Remove ${item.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">{item.description}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 border-t border-line-subtle pt-4">
          <div className="mb-2 text-xs font-bold text-ink-secondary">
            Add confirmed exclusion manually
          </div>
          <div className="space-y-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Native mobile app"
              className="bento-input"
            />
            <input
              type="text"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Optional note or client call date"
              className="bento-input"
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={title.trim().length < 3}
              className="btn-secondary w-full"
            >
              <Plus className="h-4 w-4" />
              <span>Add Exclusion</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
