import { useEffect, useMemo, useRef } from 'react';
import { Monitor, Quote } from 'lucide-react';
import { HardwareCard } from '../hardware/HardwareCard';
import { RequirementItem, SourceSpan } from '../../types/briefready';
import { formatSpanBadge } from '../../utils/readiness';

interface SourceMonitorPanelProps {
  rawText: string;
  requirements: RequirementItem[];
  activeSpan: SourceSpan | null;
  activeItemTitle?: string | null;
  onSelectSpan?: (span: SourceSpan) => void;
}

export function SourceMonitorPanel({
  rawText,
  requirements,
  activeSpan,
  activeItemTitle,
}: SourceMonitorPanelProps) {
  const highlightRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (activeSpan && highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeSpan]);

  const renderedSegments = useMemo(() => {
    if (!rawText) return null;
    if (
      !activeSpan ||
      activeSpan.start_index < 0 ||
      activeSpan.end_index <= activeSpan.start_index ||
      activeSpan.end_index > rawText.length
    ) {
      if (activeSpan?.quote) {
        const idx = rawText.indexOf(activeSpan.quote);
        if (idx >= 0) {
          return {
            before: rawText.slice(0, idx),
            match: rawText.slice(idx, idx + activeSpan.quote.length),
            after: rawText.slice(idx + activeSpan.quote.length),
            start: idx,
            end: idx + activeSpan.quote.length,
          };
        }
      }
      return null;
    }

    return {
      before: rawText.slice(0, activeSpan.start_index),
      match: rawText.slice(activeSpan.start_index, activeSpan.end_index),
      after: rawText.slice(activeSpan.end_index),
      start: activeSpan.start_index,
      end: activeSpan.end_index,
    };
  }, [rawText, activeSpan]);

  const anchoredCount = requirements.filter((r) => r.source_span !== null).length;

  return (
    <HardwareCard
      code="CRT-01"
      title="Source Evidence Monitor"
      subtitle="Verbatim client text with exact character-span spotlighting"
      headerRight={
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#c23b1c]">
          {anchoredCount} SPANS ANCHORED
        </span>
      }
      className="lg:sticky lg:top-20"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-chassis-700 bg-white px-3 py-2 font-mono text-[10px]">
        <div className="flex items-center gap-2 text-ink-secondary">
          <Monitor className="h-3.5 w-3.5 text-signal-orange" />
          {renderedSegments ? (
            <span className="font-semibold text-[#c23b1c]">
              LOCKED {formatSpanBadge(renderedSegments.start, renderedSegments.end)}
              {activeItemTitle ? ` · ${activeItemTitle}` : ''}
            </span>
          ) : (
            <span>Click any requirement card to spotlight its exact source quote</span>
          )}
        </div>
        <span className="text-ink-dim">{rawText.length} bytes</span>
      </div>

      <div className="recessed-oled relative max-h-[540px] overflow-y-auto bg-[#fafbfb] p-4 font-mono text-xs leading-6 text-ink-secondary">
        <div className="scanline-overlay absolute inset-0" />
        <div className="relative z-10 whitespace-pre-wrap break-words">
          {renderedSegments ? (
            <>
              <span className="text-ink-muted">{renderedSegments.before}</span>
              <mark
                ref={highlightRef}
                className="rounded-[2px] border border-signal-orange/60 bg-signal-orange/15 px-1 py-0.5 font-medium text-ink-primary"
              >
                {renderedSegments.match}
              </mark>
              <span className="text-ink-muted">{renderedSegments.after}</span>
            </>
          ) : rawText ? (
            rawText
          ) : (
            <span className="text-ink-dim">No raw client source text loaded.</span>
          )}
        </div>
      </div>

      {activeSpan?.quote && (
        <div className="mt-3 rounded-[4px] border border-signal-orange/35 bg-signal-orange/[0.06] p-3">
          <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#c23b1c]">
            <Quote className="h-3 w-3" />
            <span>Verbatim Quote {formatSpanBadge(activeSpan.start_index, activeSpan.end_index)}</span>
          </div>
          <p className="font-mono text-[11px] italic leading-relaxed text-ink-primary">
            “{activeSpan.quote}”
          </p>
        </div>
      )}
    </HardwareCard>
  );
}
