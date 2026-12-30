import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, SlidersHorizontal, TrendingDown, TrendingUp, X } from 'lucide-react';
import {
  WhatIfSimulationRequest,
  WhatIfSimulationResponse,
} from '../../types/briefready';
import { ErrorBanner } from '../common/ErrorBanner';

interface WhatIfSimulatorDrawerProps {
  open: boolean;
  onClose: () => void;
  currentReadiness: number;
  isSimulating: boolean;
  simulationData?: WhatIfSimulationResponse;
  simulationError?: unknown;
  onSimulate: (payload: WhatIfSimulationRequest) => Promise<WhatIfSimulationResponse>;
}

const QUICK_SCENARIOS = [
  'Cut launch timeline by 40% without changing scope',
  'Remove custom integrations and ship Phase 1 MVP',
  'Client confirms budget and content owner today',
];

export function WhatIfSimulatorDrawer({
  open,
  onClose,
  currentReadiness,
  isSimulating,
  simulationData,
  simulationError,
  onSimulate,
}: WhatIfSimulatorDrawerProps) {
  const [prompt, setPrompt] = useState('');
  const [deadline, setDeadline] = useState('');
  const [budget, setBudget] = useState('');
  const [added, setAdded] = useState('');
  const [removed, setRemoved] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleRun = () => {
    if (prompt.trim().length < 5) return;
    void onSimulate({
      scenario_prompt: prompt.trim(),
      adjustments: {
        target_deadline: deadline.trim() || undefined,
        target_budget: budget.trim() || undefined,
        added_scope: added.trim() || undefined,
        removed_scope: removed.trim() || undefined,
      },
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-graphite-950/50 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col bg-cloud p-5 shadow-bento-dark sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sunshine px-3 py-1 text-xs font-bold text-graphite-900">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  What-If Simulator
                </span>
                <h2 className="mt-2.5 text-xl font-bold text-ink-primary">
                  Test a change safely
                </h2>
                <p className="mt-0.5 text-sm text-ink-secondary">
                  Preview schedule, budget & readiness trade-offs without altering your saved brief.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary p-2"
                aria-label="Close simulator"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto pr-1">
              <div className="flex items-center justify-between rounded-[18px] bg-graphite-900 px-5 py-3.5 text-white">
                <span className="text-sm text-white/75">Current Readiness</span>
                <span className="text-xl font-extrabold text-sunshine tabular-nums">
                  {currentReadiness}%
                </span>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold text-ink-secondary">
                  Try a quick scenario
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_SCENARIOS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setPrompt(s)}
                      className="rounded-full border border-line-subtle bg-white px-3 py-1.5 text-xs font-medium text-ink-primary transition-colors hover:bg-sunshine-soft"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="sim-p" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                  What change do you want to test? *
                </label>
                <textarea
                  id="sim-p"
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe a deadline, budget, or scope trade-off…"
                  className="bento-input bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  placeholder="Target deadline (optional)"
                  className="bento-input bg-white"
                />
                <input
                  type="text"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="Target budget (optional)"
                  className="bento-input bg-white"
                />
                <input
                  type="text"
                  value={added}
                  onChange={(e) => setAdded(e.target.value)}
                  placeholder="Add scope (optional)"
                  className="bento-input bg-white"
                />
                <input
                  type="text"
                  value={removed}
                  onChange={(e) => setRemoved(e.target.value)}
                  placeholder="Remove scope (optional)"
                  className="bento-input bg-white"
                />
              </div>

              <button
                type="button"
                disabled={isSimulating || prompt.trim().length < 5}
                onClick={handleRun}
                className="btn-primary w-full py-3"
              >
                {isSimulating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <SlidersHorizontal className="h-4 w-4 text-sunshine" />
                )}
                <span>{isSimulating ? 'Simulating…' : 'Run Simulation'}</span>
              </button>

              {simulationError ? (
                <ErrorBanner error={simulationError} title="Simulation failed" />
              ) : null}

              {simulationData && (
                <div className="space-y-3 pt-2">
                  <div className="rounded-[20px] bg-white p-4 shadow-bento">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-ink-primary">
                        {simulationData.scenario_title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold tabular-nums ${
                          simulationData.readiness_delta >= 0
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : 'bg-[#FEE2E2] text-[#B91C1C]'
                        }`}
                      >
                        {simulationData.readiness_delta >= 0 ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {simulationData.readiness_delta >= 0 ? '+' : ''}
                        {simulationData.readiness_delta}% → {simulationData.projected_readiness}%
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="rounded-[14px] bg-cloud-50 p-3">
                        <div className="text-xs font-bold text-ink-secondary">Schedule Impact</div>
                        <p className="mt-1 text-xs leading-relaxed text-ink-primary">
                          {simulationData.schedule_impact}
                        </p>
                      </div>
                      <div className="rounded-[14px] bg-cloud-50 p-3">
                        <div className="text-xs font-bold text-ink-secondary">Budget Impact</div>
                        <p className="mt-1 text-xs leading-relaxed text-ink-primary">
                          {simulationData.budget_impact}
                        </p>
                      </div>
                    </div>

                    {simulationData.recommended_actions.length > 0 && (
                      <div className="mt-3 rounded-[14px] bg-sunshine-soft p-3">
                        <div className="text-xs font-bold text-graphite-900">
                          Recommended next steps
                        </div>
                        <ul className="mt-1.5 space-y-1 text-xs text-graphite-900/90">
                          {simulationData.recommended_actions.map((act, idx) => (
                            <li key={idx}>• {act}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <p className="mt-3 text-xs text-ink-muted">{simulationData.epistemic_note}</p>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
