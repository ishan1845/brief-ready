import { useEffect, useMemo, useRef, useState } from 'react';
import { MessageSquareQuote, Quote } from 'lucide-react';
import { RequirementItem, SourceSpan } from '../../types/briefready';

interface SourceQuoteMonitorProps {
  rawText: string;
  requirements: RequirementItem[];
  activeSpan: SourceSpan | null;
  activeItemTitle?: string | null;
}

export function SourceQuoteMonitor({
  rawText,
  requirements,
  activeSpan,
  activeItemTitle,
}: SourceQuoteMonitorProps) {
  const highlightRef = useRef<HTMLElement | null>(null);
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    if (activeSpan && highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setPulseKey((k) => k + 1);
    }
  }, [activeSpan]);

  const segments = useMemo(() => {
    if (!rawText || !activeSpan) return null;
    if (
      activeSpan.start_index >= 0 &&
      activeSpan.end_index > activeSpan.start_index &&
      activeSpan.end_index <= rawText.length
    ) {
      return {
        before: rawText.slice(0, activeSpan.start_index),
        match: rawText.slice(activeSpan.start_index, activeSpan.end_index),
        after: rawText.slice(activeSpan.end_index),
        start: activeSpan.start_index,
        end: activeSpan.end_index,
      };
    }
    const idx = activeSpan.quote ? rawText.indexOf(activeSpan.quote) : -1;
    if (idx >= 0) {
      return {
        before: rawText.slice(0, idx),
        match: rawText.slice(idx, idx + activeSpan.quote.length),
        after: rawText.slice(idx + activeSpan.quote.length),
        start: idx,
        end: idx + activeSpan.quote.length,
      };
    }
    return null;
  }, [rawText, activeSpan]);

  const anchoredCount = requirements.filter((r) => r.source_span !== null).length;

  return (
    <section className="bento-card lg:sticky lg:top-6">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-ink-primary">Original Client Text</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Click any card on the left to spotlight its exact source quote.
          </p>
        </div>
        <span className="pill-neutral tabular-nums">{anchoredCount} linked</span>
      </div>

      {segments && (
        <div className="mb-3 flex items-center gap-2 rounded-full bg-sunshine-soft px-3.5 py-1.5 text-xs font-semibold text-graphite-900">
          <MessageSquareQuote className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            Highlighted: {activeItemTitle || 'Selected quote'}
          </span>
          <span className="ml-auto shrink-0 font-mono text-[11px] text-graphite-900/70 tabular-nums">
            [{segments.start}:{segments.end}]
          </span>
        </div>
      )}

      <div className="max-h-[480px] overflow-y-auto whitespace-pre-wrap break-words rounded-[18px] border border-line-subtle bg-cloud-50 p-4 text-sm leading-7 text-ink-secondary">
        {segments ? (
          <>
            <span>{segments.before}</span>
            <mark
              key={pulseKey}
              ref={highlightRef}
              className="quote-spotlight-pulse rounded-[6px] bg-sunshine px-1.5 py-0.5 font-semibold text-graphite-900"
            >
              {segments.match}
            </mark>
            <span>{segments.after}</span>
          </>
        ) : (
          rawText || 'Original client message will appear here after analysis.'
        )}
      </div>

      {activeSpan?.quote && (
        <div className="mt-3 rounded-[16px] bg-graphite-900 p-4 text-white">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-sunshine">
            <Quote className="h-3.5 w-3.5" />
            <span>Exact client quote</span>
          </div>
          <p className="text-sm italic leading-relaxed text-white/90">
            “{activeSpan.quote}”
          </p>
        </div>
      )}
    </section>
  );
}
