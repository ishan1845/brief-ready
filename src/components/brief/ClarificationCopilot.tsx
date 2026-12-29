import { useState } from 'react';
import { Loader2, Mail, Send, Sparkles } from 'lucide-react';
import {
  ClarificationDraftRequest,
  ClarificationDraftResponse,
  ClarificationQuestion,
  ClarificationTone,
} from '../../types/briefready';
import { HardwareCard } from '../hardware/HardwareCard';
import { CopyButton } from '../common/CopyButton';
import { ErrorBanner } from '../common/ErrorBanner';

interface ClarificationCopilotProps {
  clientName: string;
  questions: ClarificationQuestion[];
  isDrafting: boolean;
  draftData?: ClarificationDraftResponse;
  draftError?: unknown;
  onGenerateDraft: (payload: ClarificationDraftRequest) => Promise<ClarificationDraftResponse>;
}

const TONES: Array<{ value: ClarificationTone; label: string; desc: string }> = [
  { value: 'concise', label: 'Concise', desc: 'Bullet-first for fast replies' },
  { value: 'collaborative', label: 'Collaborative', desc: 'Warm agency/partner tone' },
  { value: 'formal', label: 'Formal', desc: 'Procurement / executive sign-off' },
];

export function ClarificationCopilot({
  clientName,
  questions,
  isDrafting,
  draftData,
  draftError,
  onGenerateDraft,
}: ClarificationCopilotProps) {
  const [tone, setTone] = useState<ClarificationTone>('collaborative');
  const [recipientName, setRecipientName] = useState(
    clientName === 'To be confirmed' ? '' : clientName
  );
  const [includeTbc, setIncludeTbc] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    questions.filter((q) => q.status !== 'answered').map((q) => q.id)
  );

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerate = () => {
    void onGenerateDraft({
      tone,
      question_ids: selectedIds,
      recipient_name: recipientName.trim() || undefined,
      include_tbc_fields: includeTbc,
    });
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Controls */}
      <div className="lg:col-span-5">
        <HardwareCard
          code="CPL-01"
          title="Clarification Copilot"
          subtitle="Drafts an evidence-backed client email via FastAPI to resolve open ambiguities."
          accent="cyan"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="copilot-recipient" className="telemetry-label mb-1 block">
                Recipient Name (Optional)
              </label>
              <input
                id="copilot-recipient"
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g. Sarah / Procurement Team"
                className="hardware-input"
              />
            </div>

            <div>
              <div className="telemetry-label mb-2">Tone Selector</div>
              <div className="grid grid-cols-3 gap-2">
                {TONES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setTone(t.value)}
                    className={`rounded-[3px] border p-2 text-left transition-colors ${
                      tone === t.value
                        ? 'border-signal-orange bg-white text-[#c23b1c]'
                        : 'border-chassis-700 bg-white text-ink-muted hover:border-chassis-500'
                    }`}
                  >
                    <div className="font-mono text-[10px] font-semibold uppercase">
                      {t.label}
                    </div>
                    <div className="mt-0.5 text-[9px] text-ink-dim">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-[3px] border border-chassis-700 bg-white px-3 py-2 text-xs text-ink-secondary">
              <input
                type="checkbox"
                checked={includeTbc}
                onChange={(e) => setIncludeTbc(e.target.checked)}
                className="accent-[#eb4924]"
              />
              <span>Include unresolved “To be confirmed” overview fields</span>
            </label>

            <div>
              <div className="telemetry-label mb-2">
                Include Questions ({selectedIds.length}/{questions.length})
              </div>
              {questions.length === 0 ? (
                <p className="recessed-oled p-3 text-[11px] text-ink-dim">
                  No clarification questions queued. You can still generate a TBC confirmation
                  email.
                </p>
              ) : (
                <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                  {questions.map((q) => (
                    <label
                      key={q.id}
                      className="flex cursor-pointer items-start gap-2 rounded-[3px] border border-chassis-700 bg-white p-2.5 text-[11px] transition-colors hover:border-chassis-500"
                    >
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(q.id)}
                        onChange={() => toggleId(q.id)}
                        className="mt-0.5 accent-[#eb4924]"
                      />
                      <span className="text-ink-secondary">{q.question}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isDrafting}
              className="tactile-btn-primary w-full py-2.5"
            >
              {isDrafting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Generating Draft via FastAPI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Generate Clarification Email</span>
                </>
              )}
            </button>
          </div>
        </HardwareCard>
      </div>

      {/* Output pane */}
      <div className="lg:col-span-7">
        <HardwareCard
          code="OUT-MAIL"
          title="Generated Draft Output"
          headerRight={
            draftData ? (
              <CopyButton
                text={`Subject: ${draftData.subject}\n\n${draftData.body}`}
                label="Copy Email"
              />
            ) : undefined
          }
        >
          {draftError ? <ErrorBanner error={draftError} title="Draft Generation Failed" className="mb-3" /> : null}

          {draftData ? (
            <div className="space-y-3">
              <div className="recessed-oled p-3">
                <span className="telemetry-label mr-2">Subject:</span>
                <span className="font-mono text-xs text-ink-primary">
                  {draftData.subject}
                </span>
              </div>
              <div className="recessed-oled whitespace-pre-wrap p-4 font-mono text-xs leading-relaxed text-ink-secondary">
                {draftData.body}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-ink-dim">
                <span>
                  Tone: {draftData.tone.toUpperCase()} · Questions included:{' '}
                  {draftData.included_questions}
                </span>
                <a
                  href={`mailto:?subject=${encodeURIComponent(
                    draftData.subject
                  )}&body=${encodeURIComponent(draftData.body)}`}
                  className="inline-flex items-center gap-1 text-[#c23b1c] hover:underline"
                >
                  <Send className="h-3 w-3" />
                  <span>Open in Mail Client</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="recessed-oled flex min-h-[300px] flex-col items-center justify-center p-8 text-center">
              <Mail className="mb-3 h-7 w-7 text-ink-dim" />
              <div className="font-display text-sm font-semibold text-ink-primary">
                Ready to synthesize client follow-up
              </div>
              <p className="mt-1.5 max-w-sm text-xs text-ink-muted">
                Select open questions and tone on the left. BriefReady requests a grounded
                draft from your FastAPI backend — never inventing promises or pricing.
              </p>
            </div>
          )}
        </HardwareCard>
      </div>
    </div>
  );
}
