import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import { PipelineStageMetric } from '../../types/briefready';

interface PipelineTraceBarProps {
  stages: PipelineStageMetric[];
  traceId?: string;
}

export function PipelineTraceBar({ stages, traceId }: PipelineTraceBarProps) {
  return (
    <div className="chassis-panel p-3.5">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="telemetry-label">Pipeline Bus Trace</span>
        {traceId && (
          <span className="font-mono text-[10px] text-ink-dim">TRACE :: {traceId}</span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {stages.map((stage) => {
          const isRunning = stage.status === 'running';
          const isDone = stage.status === 'complete';
          const isError = stage.status === 'error';

          return (
            <div
              key={stage.id}
              className={`recessed-oled relative overflow-hidden px-3 py-2 transition-colors ${
                isRunning
                  ? 'border-signal-orange/70 bg-white'
                  : isDone
                    ? 'border-signal-emerald/55 bg-signal-emerald/[0.06]'
                    : isError
                      ? 'border-signal-crimson/65 bg-signal-crimson/[0.06]'
                      : 'border-chassis-700'
              }`}
            >
              {isRunning && (
                <motion.div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-signal-orange to-transparent"
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                />
              )}

              <div className="flex items-center justify-between gap-1.5">
                <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-primary">
                  {stage.label}
                </span>
                {isRunning && (
                  <Loader2 className="h-3 w-3 shrink-0 animate-spin text-signal-orange" />
                )}
                {isDone && (
                  <CheckCircle2 className="h-3 w-3 shrink-0 text-signal-emerald" />
                )}
                {isError && (
                  <AlertTriangle className="h-3 w-3 shrink-0 text-signal-crimson" />
                )}
                {stage.status === 'idle' && (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-ink-dim" />
                )}
              </div>

              <div className="mt-1 flex items-center justify-between font-mono text-[9px] uppercase text-ink-muted">
                <span>{stage.status}</span>
                {typeof stage.duration_ms === 'number' && <span>{stage.duration_ms}ms</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
