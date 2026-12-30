import { useState } from 'react';
import { Loader2, Mail, Send, Sparkles } from 'lucide-react';
import {
  ClarificationDraftRequest,
  ClarificationDraftResponse,
  ClarificationQuestion,
  ClarificationTone,
} from '../../types/briefready';
import { CopyButton } from '../common/CopyButton';
import { ErrorBanner } from '../common/ErrorBanner';

interface ClarificationCopilotCardProps {
  clientName: string;
  questions: ClarificationQuestion[];
  isDrafting: boolean;
  draftData?: ClarificationDraftResponse;
  draftError?: unknown;
  onGenerateDraft: (payload: ClarificationDraftRequest) => Promise<ClarificationDraftResponse>;
}

const TONES: Array<{ value: ClarificationTone; label: string; desc: string }> = [
  { value: 'concise', label: 'Short', desc: 'Quick bullet list' },
  { value: 'collaborative', label: 'Friendly', desc: 'Warm partner tone' },
  { value: 'formal', label: 'Formal', desc: 'Executive sign-off' },
];

export function ClarificationCopilotCard({
  clientName,
  questions,
  isDrafting,
  draftData,
  draftError,
  onGenerateDraft,
}: ClarificationCopilotCardProps) {
  const [tone, setTone] = useState<ClarificationTone>('collaborative');
  const [recipient, setRecipient] = useState(
    clientName === 'To be confirmed' ? '' : clientName
  );
  const [includeTbc, setIncludeTbc] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    questions.filter((q) => q.status !== 'answered').map((q) => q.id)
  );

  const toggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <section className="bento-card space-y-4 lg:col-span-5">
        <div>
          <h2 className="text-lg font-bold text-ink-primary">Clarification Copilot</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Draft a polite follow-up email covering your open questions and TBC fields.
          </p>
        </div>

        <div>
          <label htmlFor="cop-rec" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
            Recipient name (optional)
          </label>
          <input
            id="cop-rec"
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="e.g. Dr. Mehta"
            className="bento-input"
          />
        </div>

        <div>
          <div className="mb-2 text-xs font-semibold text-ink-secondary">Email tone</div>
          <div className="grid grid-cols-3 gap-2">
            {TONES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTone(t.value)}
                className={`rounded-[16px] border p-2.5 text-left transition-all ${
                  tone === t.value
                    ? 'border-graphite-900 bg-graphite-900 text-white'
                    : 'border-line-subtle bg-cloud-50 text-ink-primary hover:bg-white'
                }`}
              >
                <div className="text-xs font-bold">{t.label}</div>
                <div
                  className={`mt-0.5 text-[11px] ${
                    tone === t.value ? 'text-white/70' : 'text-ink-secondary'
                  }`}
                >
                  {t.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-[14px] bg-cloud-50 px-3.5 py-2.5 text-sm text-ink-primary">
          <input
            type="checkbox"
            checked={includeTbc}
            onChange={(e) => setIncludeTbc(e.target.checked)}
            className="h-4 w-4 accent-graphite-900"
          />
          <span>Also list “To be confirmed” fields</span>
        </label>

        {questions.length > 0 && (
          <div>
            <div className="mb-2 text-xs font-semibold text-ink-secondary">
              Questions to include ({selectedIds.length}/{questions.length})
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {questions.map((q) => (
                <label
                  key={q.id}
                  className="flex cursor-pointer items-start gap-2.5 rounded-[14px] border border-line-subtle bg-cloud-50 p-3 text-xs text-ink-primary"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(q.id)}
                    onChange={() => toggle(q.id)}
                    className="mt-0.5 h-4 w-4 accent-graphite-900"
                  />
                  <span className="leading-relaxed">{q.question}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={isDrafting}
          onClick={() =>
            void onGenerateDraft({
              tone,
              question_ids: selectedIds,
              recipient_name: recipient.trim() || undefined,
              include_tbc_fields: includeTbc,
            })
          }
          className="btn-sunshine w-full py-3"
        >
          {isDrafting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span>{isDrafting ? 'Writing Draft…' : 'Generate Email Draft'}</span>
        </button>
      </section>

      <section className="bento-card lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-ink-primary">Ready-to-Send Email</h2>
            <p className="mt-0.5 text-sm text-ink-secondary">
              Review, copy, or open directly in your email app.
            </p>
          </div>
          {draftData && (
            <CopyButton
              text={`Subject: ${draftData.subject}\n\n${draftData.body}`}
              label="Copy Email"
            />
          )}
        </div>

        {draftError ? (
          <ErrorBanner error={draftError} title="Could not generate draft" className="mb-4" />
        ) : null}

        {draftData ? (
          <div className="space-y-3">
            <div className="rounded-[16px] bg-cloud-50 px-4 py-3 text-sm">
              <span className="mr-2 font-semibold text-ink-secondary">Subject:</span>
              <span className="font-bold text-ink-primary">{draftData.subject}</span>
            </div>
            <div className="whitespace-pre-wrap rounded-[18px] border border-line-subtle bg-cloud-50 p-5 text-sm leading-relaxed text-ink-primary">
              {draftData.body}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-ink-secondary">
              <span className="capitalize">
                {draftData.tone} tone · {draftData.included_questions} questions included
              </span>
              <a
                href={`mailto:?subject=${encodeURIComponent(
                  draftData.subject
                )}&body=${encodeURIComponent(draftData.body)}`}
                className="btn-primary py-2 text-xs"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Open in Mail App</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[20px] border border-dashed border-line-strong bg-cloud-50 p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sunshine-soft text-graphite-900">
              <Mail className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-ink-primary">No email drafted yet</h3>
            <p className="mt-1.5 max-w-sm text-sm text-ink-secondary">
              Pick a tone and click <strong>Generate Email Draft</strong> on the left to ask your
              client the exact questions that matter.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
