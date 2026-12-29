import { useState } from 'react';
import { AlertOctagon, CheckCircle2, HelpCircle, MessageSquarePlus, Quote } from 'lucide-react';
import {
  ClarificationQuestion,
  RequirementItem,
  SourceSpan,
} from '../../types/briefready';
import { HardwareCard } from '../hardware/HardwareCard';
import { LedBadge } from '../hardware/LedBadge';
import { EmptyState } from '../common/EmptyState';
import { formatSpanBadge } from '../../utils/readiness';

interface PendingDecisionsPanelProps {
  requirements: RequirementItem[];
  questions: ClarificationQuestion[];
  onPromoteToConfirmed: (id: string, resolutionNote: string) => void;
  onUpdateQuestionAnswer: (id: string, answer: string, status: ClarificationQuestion['status']) => void;
  onAddQuestion: (question: string, reason: string) => void;
  onFocusSpan?: (span: SourceSpan, title: string) => void;
}

export function PendingDecisionsPanel({
  requirements,
  questions,
  onPromoteToConfirmed,
  onUpdateQuestionAnswer,
  onAddQuestion,
  onFocusSpan,
}: PendingDecisionsPanelProps) {
  const pendingItems = requirements.filter(
    (r) => r.category === 'unclear' || r.category === 'contradiction'
  );
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [newQuestion, setNewQuestion] = useState('');
  const [newReason, setNewReason] = useState('');

  const handleAddQuestion = () => {
    if (newQuestion.trim().length < 5) return;
    onAddQuestion(newQuestion.trim(), newReason.trim() || 'Added during brief review');
    setNewQuestion('');
    setNewReason('');
  };

  return (
    <div className="space-y-5">
      <HardwareCard
        code="PND-01"
        title="Unclear Items & Contradictions"
        subtitle="Confirm directly with client before promoting to Confirmed scope."
        accent="amber"
        headerRight={
          <LedBadge
            label={`${pendingItems.length} OPEN`}
            color={pendingItems.length === 0 ? 'emerald' : 'amber'}
            size="xs"
          />
        }
      >
        {pendingItems.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            code="ALL_CLEAR"
            title="Zero unclear or conflicting requirements"
            description="Every extracted requirement is currently verified or explicitly resolved."
          />
        ) : (
          <div className="space-y-3">
            {pendingItems.map((item) => {
              const isContradiction = item.category === 'contradiction';
              return (
                <div
                  key={item.id}
                  className={`recessed-oled p-4 ${
                    isContradiction
                      ? 'border-signal-crimson/40'
                      : 'border-signal-amber/35'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isContradiction ? (
                        <AlertOctagon className="h-4 w-4 text-[#b91c1c]" />
                      ) : (
                        <HelpCircle className="h-4 w-4 text-[#b45309]" />
                      )}
                      <h4 className="font-display text-sm font-semibold text-ink-primary">
                        {item.title}
                      </h4>
                    </div>
                    <LedBadge
                      label={isContradiction ? 'CONTRADICTION' : 'UNCLEAR'}
                      color={isContradiction ? 'crimson' : 'amber'}
                      size="xs"
                    />
                  </div>

                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {item.description}
                  </p>

                  {item.source_span && (
                    <button
                      type="button"
                      onClick={() => onFocusSpan?.(item.source_span!, item.title)}
                      className="mt-2.5 flex w-full items-start gap-2 rounded-[2px] border border-chassis-700 bg-chassis-900 px-2.5 py-2 text-left hover:border-signal-orange/50"
                    >
                      <Quote className="mt-0.5 h-3 w-3 shrink-0 text-[#b45309]" />
                      <span className="font-mono text-[10px] text-ink-secondary">
                        <strong className="text-[#b45309]">
                          {formatSpanBadge(
                            item.source_span.start_index,
                            item.source_span.end_index
                          )}
                        </strong>{' '}
                        “{item.source_span.quote}”
                      </span>
                    </button>
                  )}

                  {item.conflicting_span && (
                    <div className="mt-2 flex items-start gap-2 rounded-[2px] border border-signal-crimson/35 bg-signal-crimson/[0.06] px-2.5 py-2 font-mono text-[10px] text-ink-secondary">
                      <AlertOctagon className="mt-0.5 h-3 w-3 shrink-0 text-[#b91c1c]" />
                      <span>
                        <strong className="text-[#b91c1c]">
                          Conflict{' '}
                          {formatSpanBadge(
                            item.conflicting_span.start_index,
                            item.conflicting_span.end_index
                          )}
                        </strong>{' '}
                        “{item.conflicting_span.quote}”
                      </span>
                    </div>
                  )}

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={notesById[item.id] ?? ''}
                      onChange={(e) =>
                        setNotesById((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder="Client confirmation note (required to lock as Confirmed)"
                      className="hardware-input flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onPromoteToConfirmed(item.id, notesById[item.id]?.trim() || 'Confirmed by user');
                        setNotesById((prev) => ({ ...prev, [item.id]: '' }));
                      }}
                      className="tactile-btn-emerald shrink-0 py-2 text-[10px]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Confirm & Lock</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </HardwareCard>

      <HardwareCard
        code="QST-02"
        title="Clarification Questions Log"
        subtitle="Track answers received from the client to raise readiness."
        headerRight={
          <span className="font-mono text-[10px] uppercase text-ink-muted">
            {questions.filter((q) => q.status === 'answered').length}/{questions.length} Answered
          </span>
        }
      >
        <div className="space-y-3">
          {questions.map((q) => (
            <div key={q.id} className="recessed-oled p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-xs font-medium text-ink-primary">{q.question}</p>
                <LedBadge
                  label={q.status}
                  color={q.status === 'answered' ? 'emerald' : q.status === 'sent' ? 'cyan' : 'amber'}
                  size="xs"
                />
              </div>
              <p className="mt-1 font-mono text-[10px] text-ink-muted">Why: {q.reason}</p>
              <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  defaultValue={q.client_answer ?? ''}
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (val !== (q.client_answer ?? '')) {
                      onUpdateQuestionAnswer(q.id, val, val ? 'answered' : 'open');
                    }
                  }}
                  placeholder="Record client reply here (blur to apply)"
                  className="hardware-input flex-1"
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
                  className="hardware-input sm:w-36"
                >
                  <option value="open">Open</option>
                  <option value="sent">Sent</option>
                  <option value="answered">Answered</option>
                </select>
              </div>
            </div>
          ))}

          {/* Add new question */}
          <div className="rounded-[3px] border border-dashed border-chassis-600 bg-chassis-850/70 p-3">
            <div className="telemetry-label mb-2">Add Manual Clarification Question</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="Question to send to client..."
                className="hardware-input"
              />
              <input
                type="text"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="Why this matters for scope..."
                className="hardware-input"
              />
            </div>
            <button
              type="button"
              onClick={handleAddQuestion}
              disabled={newQuestion.trim().length < 5}
              className="tactile-btn-primary mt-2.5 py-1.5 text-[10px]"
            >
              <MessageSquarePlus className="h-3 w-3" />
              <span>Add Question</span>
            </button>
          </div>
        </div>
      </HardwareCard>
    </div>
  );
}
