import { ArrowRight, Loader2, RotateCcw } from 'lucide-react';
import { DemoInputPreset, DemoPresetChips } from './DemoPresetChips';
import { ProjectRecord } from '../../types/briefready';
import { TbcPill } from '../common/TbcPill';

interface RequestInputCardProps {
  title: string;
  clientName: string;
  sourceChannel: ProjectRecord['source_channel'];
  rawRequest: string;
  isSubmitting: boolean;
  onChangeTitle: (value: string) => void;
  onChangeClientName: (value: string) => void;
  onChangeChannel: (value: ProjectRecord['source_channel']) => void;
  onChangeRawRequest: (value: string) => void;
  onSelectPreset: (preset: DemoInputPreset) => void;
  onSubmit: () => void;
  onClear: () => void;
  submitLabel?: string;
}

const CHANNELS: Array<{ value: ProjectRecord['source_channel']; label: string }> = [
  { value: 'email', label: 'Client Email' },
  { value: 'chat', label: 'WhatsApp / Slack / Chat' },
  { value: 'meeting_notes', label: 'Meeting Notes' },
  { value: 'rfp', label: 'RFP / Spec Excerpt' },
  { value: 'other', label: 'Other Message' },
];

export function RequestInputCard({
  title,
  clientName,
  sourceChannel,
  rawRequest,
  isSubmitting,
  onChangeTitle,
  onChangeClientName,
  onChangeChannel,
  onChangeRawRequest,
  onSelectPreset,
  onSubmit,
  onClear,
  submitLabel = 'Analyze Client Request',
}: RequestInputCardProps) {
  const charCount = rawRequest.length;
  const wordCount = rawRequest.trim() ? rawRequest.trim().split(/\s+/).length : 0;
  const canSubmit = rawRequest.trim().length >= 20 && !isSubmitting;

  return (
    <section className="bento-card space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink-primary">Paste the client&apos;s raw message</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Keep their original words — BriefReady links every finding straight back to the exact sentence.
          </p>
        </div>
        <span className="pill-neutral tabular-nums">
          {wordCount} words · {charCount} chars
        </span>
      </div>

      <DemoPresetChips onSelectPreset={onSelectPreset} disabled={isSubmitting} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="req-title" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
            Project name (optional)
          </label>
          <input
            id="req-title"
            type="text"
            value={title}
            onChange={(e) => onChangeTitle(e.target.value)}
            placeholder="e.g. Clinic Booking Website"
            className="bento-input"
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label htmlFor="req-client" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
            Client name (optional)
          </label>
          <input
            id="req-client"
            type="text"
            value={clientName}
            onChange={(e) => onChangeClientName(e.target.value)}
            placeholder="e.g. Solis Dental"
            className="bento-input"
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label htmlFor="req-channel" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
            Where did this come from?
          </label>
          <select
            id="req-channel"
            value={sourceChannel}
            onChange={(e) => onChangeChannel(e.target.value as ProjectRecord['source_channel'])}
            className="bento-input"
            disabled={isSubmitting}
          >
            {CHANNELS.map((ch) => (
              <option key={ch.value} value={ch.value}>
                {ch.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="req-raw" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
          Client message
        </label>
        <textarea
          id="req-raw"
          rows={8}
          value={rawRequest}
          onChange={(e) => onChangeRawRequest(e.target.value)}
          placeholder="Paste a client email, WhatsApp chat, or meeting notes here (minimum 20 characters)…"
          className="bento-input min-h-[200px] resize-y leading-relaxed"
          disabled={isSubmitting}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line-subtle pt-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
          <span>Missing info stays tagged</span>
          <TbcPill />
          <span>and exclusions are never guessed.</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClear}
            disabled={isSubmitting || !rawRequest}
            className="btn-secondary"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Clear</span>
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSubmit}
            className="btn-primary px-6"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing…</span>
              </>
            ) : (
              <>
                <span>{submitLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
