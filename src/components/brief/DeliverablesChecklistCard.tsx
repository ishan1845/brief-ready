import { useState } from 'react';
import { CheckSquare, Plus, Square, Trash2 } from 'lucide-react';
import { DeliverableItem, TBC_SENTINEL } from '../../types/briefready';
import { TbcPill } from '../common/TbcPill';
import { EmptyState } from '../common/EmptyState';
import { isTbcValue, normalizeTbcField } from '../../utils/readiness';

interface DeliverablesChecklistCardProps {
  deliverables: DeliverableItem[];
  onChange: (next: DeliverableItem[]) => void;
}

export function DeliverablesChecklistCard({
  deliverables,
  onChange,
}: DeliverablesChecklistCardProps) {
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [criteria, setCriteria] = useState('');

  const handleAdd = () => {
    if (title.trim().length < 2) return;
    onChange([
      ...deliverables,
      {
        id: `del_${Date.now().toString(36)}`,
        title: title.trim(),
        owner: normalizeTbcField(owner),
        due_date: normalizeTbcField(dueDate),
        acceptance_criteria: normalizeTbcField(criteria),
        completed: false,
        source_span: null,
      },
    ]);
    setTitle('');
    setOwner('');
    setDueDate('');
    setCriteria('');
  };

  return (
    <section className="bento-card space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink-primary">Deliverables Checklist</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Unresolved owners, due dates, or acceptance rules stay tagged “{TBC_SENTINEL}”.
          </p>
        </div>
        <span className="pill-neutral tabular-nums">
          {deliverables.filter((d) => d.completed).length}/{deliverables.length} done
        </span>
      </div>

      {deliverables.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No deliverables added yet"
          description="Add the exact files, pages, or features you will hand over. Leave blanks if not decided yet."
        />
      ) : (
        <div className="space-y-2.5">
          {deliverables.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-[16px] border border-line-subtle bg-cloud-50 p-4"
            >
              <button
                type="button"
                onClick={() =>
                  onChange(
                    deliverables.map((d) =>
                      d.id === item.id ? { ...d, completed: !d.completed } : d
                    )
                  )
                }
                className="mt-0.5 text-ink-secondary hover:text-[#15803D]"
                aria-label={`Toggle ${item.title}`}
              >
                {item.completed ? (
                  <CheckSquare className="h-5 w-5 text-[#15803D]" />
                ) : (
                  <Square className="h-5 w-5" />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <div
                  className={`text-sm font-bold ${
                    item.completed ? 'text-ink-muted line-through' : 'text-ink-primary'
                  }`}
                >
                  {item.title}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                    Owner:{' '}
                    {isTbcValue(item.owner) ? (
                      <TbcPill />
                    ) : (
                      <strong className="text-ink-primary">{item.owner}</strong>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                    Due:{' '}
                    {isTbcValue(item.due_date) ? (
                      <TbcPill />
                    ) : (
                      <strong className="text-ink-primary">{item.due_date}</strong>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                    Done when:{' '}
                    {isTbcValue(item.acceptance_criteria) ? (
                      <TbcPill />
                    ) : (
                      <strong className="text-ink-primary">{item.acceptance_criteria}</strong>
                    )}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onChange(deliverables.filter((d) => d.id !== item.id))}
                className="rounded-full p-1.5 text-ink-muted hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                aria-label={`Delete ${item.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-[18px] border border-dashed border-line-strong bg-white p-4">
        <div className="mb-3 text-xs font-bold text-ink-secondary">Add a new deliverable</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Deliverable name (e.g. Booking Page UI)"
            className="bento-input md:col-span-2"
          />
          <input
            type="text"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            placeholder="Owner (leave blank for TBC)"
            className="bento-input"
          />
          <input
            type="text"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            placeholder="Due date (leave blank for TBC)"
            className="bento-input"
          />
          <input
            type="text"
            value={criteria}
            onChange={(e) => setCriteria(e.target.value)}
            placeholder="Definition of done (leave blank for TBC)"
            className="bento-input md:col-span-2"
          />
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={title.trim().length < 2}
          className="btn-primary mt-3.5"
        >
          <Plus className="h-4 w-4" />
          <span>Add Deliverable</span>
        </button>
      </div>
    </section>
  );
}
