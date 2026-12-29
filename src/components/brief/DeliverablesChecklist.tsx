import { useState } from 'react';
import { CheckSquare, Plus, Square, Trash2 } from 'lucide-react';
import { DeliverableItem, TBC_SENTINEL } from '../../types/briefready';
import { HardwareCard } from '../hardware/HardwareCard';
import { TbcBadge } from '../common/TbcBadge';
import { EmptyState } from '../common/EmptyState';
import { isTbcValue, normalizeTbcField } from '../../utils/readiness';

interface DeliverablesChecklistProps {
  deliverables: DeliverableItem[];
  onChange: (next: DeliverableItem[]) => void;
}

export function DeliverablesChecklist({
  deliverables,
  onChange,
}: DeliverablesChecklistProps) {
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [criteria, setCriteria] = useState('');

  const handleToggle = (id: string) => {
    onChange(
      deliverables.map((d) => (d.id === id ? { ...d, completed: !d.completed } : d))
    );
  };

  const handleRemove = (id: string) => {
    onChange(deliverables.filter((d) => d.id !== id));
  };

  const handleAdd = () => {
    if (title.trim().length < 2) return;
    const item: DeliverableItem = {
      id: `del_${Date.now().toString(36)}`,
      title: title.trim(),
      owner: normalizeTbcField(owner),
      due_date: normalizeTbcField(dueDate),
      acceptance_criteria: normalizeTbcField(criteria),
      completed: false,
      source_span: null,
    };
    onChange([...deliverables, item]);
    setTitle('');
    setOwner('');
    setDueDate('');
    setCriteria('');
  };

  const doneCount = deliverables.filter((d) => d.completed).length;

  return (
    <HardwareCard
      code="DLV-01"
      title="Deliverables Checklist"
      subtitle={`Missing owners, due dates, or acceptance criteria default to "${TBC_SENTINEL}".`}
      accent="cyan"
      headerRight={
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
          {doneCount}/{deliverables.length} CHECKED
        </span>
      }
    >
      <div className="space-y-3">
        {deliverables.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            code="NO_DELIVERABLES"
            title="No deliverables committed yet"
            description="Add concrete artifacts below. Leave Owner, Due Date, or Definition of Done blank if unresolved — BriefReady marks them To be confirmed."
          />
        ) : (
          deliverables.map((item) => (
            <div
              key={item.id}
              className={`recessed-oled flex items-start gap-3 p-3.5 transition-colors ${
                item.completed ? 'border-signal-emerald/35 opacity-85' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => handleToggle(item.id)}
                className="mt-0.5 text-ink-muted transition-colors hover:text-[#15803d]"
                aria-label={`Toggle deliverable ${item.title}`}
              >
                {item.completed ? (
                  <CheckSquare className="h-4 w-4 text-[#15803d]" />
                ) : (
                  <Square className="h-4 w-4" />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <div
                  className={`text-sm font-medium ${
                    item.completed ? 'text-ink-muted line-through' : 'text-ink-primary'
                  }`}
                >
                  {item.title}
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] uppercase text-ink-dim">Owner:</span>
                    {isTbcValue(item.owner) ? (
                      <TbcBadge />
                    ) : (
                      <span className="font-mono text-ink-secondary">{item.owner}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] uppercase text-ink-dim">Due:</span>
                    {isTbcValue(item.due_date) ? (
                      <TbcBadge />
                    ) : (
                      <span className="font-mono text-ink-secondary">{item.due_date}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] uppercase text-ink-dim">DoD:</span>
                    {isTbcValue(item.acceptance_criteria) ? (
                      <TbcBadge />
                    ) : (
                      <span className="text-ink-secondary">{item.acceptance_criteria}</span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRemove(item.id)}
                className="text-ink-dim transition-colors hover:text-[#b91c1c]"
                aria-label={`Remove deliverable ${item.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}

        <div className="rounded-[3px] border border-dashed border-chassis-600 bg-chassis-850/70 p-3.5">
          <div className="telemetry-label mb-2.5">Add Deliverable Artifact</div>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Deliverable title (e.g. Responsive Figma Prototypes)"
              className="hardware-input md:col-span-2"
            />
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Owner (blank → To be confirmed)"
              className="hardware-input"
            />
            <input
              type="text"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              placeholder="Due date (blank → To be confirmed)"
              className="hardware-input"
            />
            <input
              type="text"
              value={criteria}
              onChange={(e) => setCriteria(e.target.value)}
              placeholder="Acceptance criteria / DoD (blank → To be confirmed)"
              className="hardware-input md:col-span-2"
            />
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={title.trim().length < 2}
            className="tactile-btn-primary mt-3 py-1.5 text-[10px]"
          >
            <Plus className="h-3 w-3" />
            <span>Add Deliverable</span>
          </button>
        </div>
      </div>
    </HardwareCard>
  );
}
