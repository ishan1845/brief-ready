import { Play, RotateCcw, Loader2 } from 'lucide-react';
import { HardwareCard } from '../hardware/HardwareCard';
import { DemoInputPreset, DemoPresetChips } from './DemoPresetChips';
import { ProjectRecord } from '../../types/briefready';

interface RequestInputPanelProps {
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
  { value: 'chat', label: 'Chat / WhatsApp / Slack' },
  { value: 'meeting_notes', label: 'Meeting Notes' },
  { value: 'rfp', label: 'RFP / Spec Excerpt' },
  { value: 'other', label: 'Other Raw Input' },
];

export function RequestInputPanel({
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
  submitLabel = 'Run Scope Analysis',
}: RequestInputPanelProps) {
  const charCount = rawRequest.length;
  const wordCount = rawRequest.trim() ? rawRequest.trim().split(/\s+/).length : 0;
  const canSubmit = rawRequest.trim().length >= 20 && !isSubmitting;

  return (
    <HardwareCard
      code="IN-01"
      title="Raw Client Request Ingress"
      subtitle="Paste unstructured client wording verbatim — character indices are preserved for evidence anchoring."
      accent="cyan"
      headerRight={
        <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
          {wordCount}w · {charCount} chars
        </div>
      }
    >
      <div className="space-y-4">
        <DemoPresetChips onSelectPreset={onSelectPreset} disabled={isSubmitting} />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="req-title" className="telemetry-label mb-1 block">
              Project Title (Optional)
            </label>
            <input
              id="req-title"
              type="text"
              value={title}
              onChange={(e) => onChangeTitle(e.target.value)}
              placeholder="Auto-inferred or TBC"
              className="hardware-input"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label htmlFor="req-client" className="telemetry-label mb-1 block">
              Client Name (Optional)
            </label>
            <input
              id="req-client"
              type="text"
              value={clientName}
              onChange={(e) => onChangeClientName(e.target.value)}
              placeholder="To be confirmed"
              className="hardware-input"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label htmlFor="req-channel" className="telemetry-label mb-1 block">
              Source Channel
            </label>
            <select
              id="req-channel"
              value={sourceChannel}
              onChange={(e) =>
                onChangeChannel(e.target.value as ProjectRecord['source_channel'])
              }
              className="hardware-input"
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
          <label htmlFor="req-raw" className="telemetry-label mb-1 block">
            Verbatim Client Text
          </label>
          <textarea
            id="req-raw"
            rows={10}
            value={rawRequest}
            onChange={(e) => onChangeRawRequest(e.target.value)}
            placeholder="Paste raw client emails, WhatsApp/Slack messages, call transcripts, or RFP snippets here. Minimum 20 characters."
            className="hardware-input min-h-[220px] resize-y leading-relaxed"
            disabled={isSubmitting}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-chassis-700/80 pt-3">
          <div className="font-mono text-[10px] text-ink-dim">
            Guardrail: Missing details will remain{' '}
            <span className="font-semibold text-[#b45309]">To be confirmed</span>. Exclusions are never
            auto-invented.
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClear}
              disabled={isSubmitting || !rawRequest}
              className="tactile-btn py-2"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
            <button
              type="button"
              onClick={onSubmit}
              disabled={!canSubmit}
              className="tactile-btn-primary px-5 py-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>{submitLabel}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </HardwareCard>
  );
}
