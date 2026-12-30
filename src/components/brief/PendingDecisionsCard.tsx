import { useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, MessageSquarePlus, Quote } from 'lucide-react';
import { ClarificationQuestion, RequirementItem } from '../../types/briefready';
import { EmptyState } from '../common/EmptyState';

interface PendingDecisionsCardProps {
  requirements: RequirementItem[];
  questions: ClarificationQuestion[];
  onPromoteToConfirmed: (id: string, note: string) => void;
  onUpdateQuestionAnswer: (
    id: string,
    answer: string,
    status: ClarificationQuestion['status']
  ) => void;
  onAddQuestion: (question: string, reason: string) => void;
}

export function PendingDecisionsCard({
  requirements,
  questions,
  onPromoteToConfirmed,
  onUpdateQuestionAnswer,
  onAddQuestion,
}: PendingDecisionsCardProps) {
  const pending = requirements.filter(
    (r) => r.category === 'unclear' || r.category === 'contradiction'
  );
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [newQ, setNewQ] = useState('');
  const [newReason, setNewReason] = useState('');

  const handleAddQ = () => {
    if (newQ.trim().length < 5) return;
    onAddQuestion(newQ.trim(), newReason.trim() || 'Added during review');
    setNewQ('');
    setNewReason('');
  };

  return (
    <div className="space-y-5">
      <section className="bento-card">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-ink-primary">Items Waiting on Confirmation</h2>
            <p className="mt-0.5 text-sm text-ink-secondary">
              Unclear = vague wording or conflicting statements. Confirm with the client before locking them.
            </p>
          </div>
          <span className={pending.length === 0 ? 'pill-confirmed' : 'pill-unclear'}>
            {pending.length} open
          </span>
        </div>

        {pending.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="Everything is clear!"
            description="No unclear or conflicting items remain in this project brief."
          />
        ) : (
          <div className="space-y-4">
            {pending.map((item) => {
              const isConflict = item.category === 'contradiction';
              return (
                <div
                  key={item.id}
                  className={`rounded-[18px] border p-4 ${
                    isConflict
                      ? 'border-[#FECACA] bg-[#FEF2F2]/60'
                      : 'border-[#FDE68A] bg-sunshine-soft/45'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isConflict ? (
                        <AlertTriangle className="h-4 w-4 text-[#B91C1C]" />
                      ) : (
                        <HelpCircle className="h-4 w-4 text-[#92400E]" />
                      )}
                      <h3 className="text-sm font-bold text-ink-primary">{item.title}</h3>
                    </div>
                    <span className={isConflict ? 'pill-missing' : 'pill-unclear'}>
                      {isConflict ? 'Conflict' : 'Unclear'}
                    </span>
                  </div>

                  <p className="mt-1.5 text-sm text-ink-secondary">{item.description}</p>

                  {item.source_span && (
                    <div className="mt-2.5 flex items-start gap-2 rounded-[12px] bg-white px-3 py-2 text-xs text-ink-primary">
                      <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#92400E]" />
                      <span className="italic">“{item.source_span.quote}”</span>
                    </div>
                  )}

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={notes[item.id] ?? ''}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder="Add client confirmation note (e.g. Approved Stripe deposit)"
                      className="bento-input bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onPromoteToConfirmed(
                          item.id,
                          notes[item.id]?.trim() || 'Confirmed with client'
                        );
                        setNotes((prev) => ({ ...prev, [item.id]: '' }));
                      }}
                      className="btn-primary shrink-0"
                    >
                      <CheckCircle2 className="h-4 w-4 text-sunshine" />
                      <span>Confirm & Promote</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="bento-card">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-ink-primary">Client Questions Tracker</h2>
            <p className="mt-0.5 text-sm text-ink-secondary">
              Save answers as your client replies to keep a clean decision log.
            </p>
          </div>
          <span className="pill-neutral tabular-nums">
            {questions.filter((q) => q.status === 'answered').length}/{questions.length} answered
          </span>
        </div>

        <div className="space-y-3">
          {questions.map((q) => (
            <div key={q.id} className="rounded-[16px] border border-line-subtle bg-cloud-50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-sm font-semibold text-ink-primary">{q.question}</p>
                <span
                  className={
                    q.status === 'answered'
                      ? 'pill-confirmed'
                      : q.status === 'sent'
                        ? 'pill-unclear'
                        : 'pill-neutral'
                  }
                >
                  {q.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-secondary">{q.reason}</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  defaultValue={q.client_answer ?? ''}
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (val !== (q.client_answer ?? '')) {
                      onUpdateQuestionAnswer(q.id, val, val ? 'answered' : 'open');
                    }
                  }}
                  placeholder="Type client's answer here…"
                  className="bento-input bg-white"
                />
                <select
                  value={q.status}
                  onChange={(e) =>
                    onUpdateQuestionAnswer(
                      q.id,
                      q.client_answer ?? '',
                      e.target.value as ClarificationQuestion['status']
                    )
                  }
                  className="bento-input bg-white sm:w-40"
                >
                  <option value="open">Open</option>
                  <option value="sent">Sent</option>
                  <option value="answered">Answered</option>
                </select>
              </div>
            </div>
          ))}

          <div className="rounded-[18px] border border-dashed border-line-strong bg-white p-4">
            <div className="mb-2.5 text-xs font-bold text-ink-secondary">
              Add another question for your client
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={newQ}
                onChange={(e) => setNewQ(e.target.value)}
                placeholder="Your question…"
                className="bento-input"
              />
              <input
                type="text"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="Why this decision matters…"
                className="bento-input"
              />
            </div>
            <button
              type="button"
              onClick={handleAddQ}
              disabled={newQ.trim().length < 5}
              className="btn-secondary mt-3"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>Add Question</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
