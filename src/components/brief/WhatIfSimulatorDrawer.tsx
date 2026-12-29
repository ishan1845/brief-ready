import { useState } from 'react';
import { Loader2, SlidersHorizontal, TrendingDown, TrendingUp } from 'lucide-react';
import {
  WhatIfSimulationRequest,
  WhatIfSimulationResponse,
} from '../../types/briefready';
import { EjectingSlotDrawer } from '../hardware/EjectingSlotDrawer';
import { LedBadge } from '../hardware/LedBadge';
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

const SCENARIO_CHIPS = [
  'Cut launch timeline by 40% without changing scope',
  'Remove custom integrations and freeze Phase 1 to MVP',
  'Client confirms budget & content owner today',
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
  const [scenarioPrompt, setScenarioPrompt] = useState('');
  const [targetDeadline, setTargetDeadline] = useState('');
  const [targetBudget, setTargetBudget] = useState('');
  const [addedScope, setAddedScope] = useState('');
  const [removedScope, setRemovedScope] = useState('');

  const handleRun = () => {
    if (scenarioPrompt.trim().length < 5) return;
    void onSimulate({
      scenario_prompt: scenarioPrompt.trim(),
      adjustments: {
        target_deadline: targetDeadline.trim() || undefined,
        target_budget: targetBudget.trim() || undefined,
        added_scope: addedScope.trim() || undefined,
        removed_scope: removedScope.trim() || undefined,
      },
    });
  };

  return (
    <EjectingSlotDrawer
      open={open}
      onClose={onClose}
      slotCode="SIM-BAY"
      title="What-If Scope Simulator"
      subtitle="Model timeline, budget, and scope trade-offs against current brief evidence without mutating saved data."
      widthClass="max-w-xl"
    >
      <div className="space-y-4">
        <div className="recessed-oled flex items-center justify-between px-3.5 py-2.5">
          <span className="telemetry-label">Baseline Readiness</span>
          <span className="font-mono text-sm font-semibold text-[#c23b1c]">
            {currentReadiness}%
          </span>
        </div>

        <div>
          <div className="telemetry-label mb-2">Quick Scenario Prompts</div>
          <div className="flex flex-wrap gap-1.5">
            {SCENARIO_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setScenarioPrompt(chip)}
                className="rounded-[2px] border border-chassis-600 bg-white px-2.5 py-1 font-mono text-[10px] text-ink-secondary transition-colors hover:border-signal-orange/60 hover:text-[#c23b1c]"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="sim-prompt" className="telemetry-label mb-1 block">
            Scenario Hypothesis *
          </label>
          <textarea
            id="sim-prompt"
            rows={3}
            value={scenarioPrompt}
            onChange={(e) => setScenarioPrompt(e.target.value)}
            placeholder="Describe a scope, timeline, or budget change to stress-test..."
            className="hardware-input resize-y"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="sim-deadline" className="telemetry-label mb-1 block">
              Target Deadline
            </label>
            <input
              id="sim-deadline"
              type="text"
              value={targetDeadline}
              onChange={(e) => setTargetDeadline(e.target.value)}
              placeholder="e.g. 2 weeks earlier"
              className="hardware-input"
            />
          </div>
          <div>
            <label htmlFor="sim-budget" className="telemetry-label mb-1 block">
              Target Budget
            </label>
            <input
              id="sim-budget"
              type="text"
              value={targetBudget}
              onChange={(e) => setTargetBudget(e.target.value)}
              placeholder="e.g. $10,000 cap"
              className="hardware-input"
            />
          </div>
          <div>
            <label htmlFor="sim-add" className="telemetry-label mb-1 block">
              Added Scope
            </label>
            <input
              id="sim-add"
              type="text"
              value={addedScope}
              onChange={(e) => setAddedScope(e.target.value)}
              placeholder="Optional addition"
              className="hardware-input"
            />
          </div>
          <div>
            <label htmlFor="sim-rem" className="telemetry-label mb-1 block">
              Removed Scope
            </label>
            <input
              id="sim-rem"
              type="text"
              value={removedScope}
              onChange={(e) => setRemovedScope(e.target.value)}
              placeholder="Optional deferral"
              className="hardware-input"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleRun}
          disabled={isSimulating || scenarioPrompt.trim().length < 5}
          className="tactile-btn-primary w-full py-2.5"
        >
          {isSimulating ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Simulating Trade-offs...</span>
            </>
          ) : (
            <>
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Run What-If Simulation</span>
            </>
          )}
        </button>

        {simulationError ? (
          <ErrorBanner error={simulationError} title="Simulation Fault" />
        ) : null}

        {simulationData && (
          <div className="space-y-3 border-t border-chassis-700 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-ink-primary">
                {simulationData.scenario_title}
              </h3>
              <div className="flex items-center gap-1.5 font-mono text-xs font-semibold">
                {simulationData.readiness_delta >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-[#15803d]" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-[#b91c1c]" />
                )}
                <span
                  className={
                    simulationData.readiness_delta >= 0
                      ? 'text-[#15803d]'
                      : 'text-[#b91c1c]'
                  }
                >
                  {simulationData.readiness_delta >= 0 ? '+' : ''}
                  {simulationData.readiness_delta}% → {simulationData.projected_readiness}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="recessed-oled p-3">
                <div className="telemetry-label">Schedule Impact</div>
                <p className="mt-1 text-xs text-ink-secondary">
                  {simulationData.schedule_impact}
                </p>
              </div>
              <div className="recessed-oled p-3">
                <div className="telemetry-label">Budget Impact</div>
                <p className="mt-1 text-xs text-ink-secondary">
                  {simulationData.budget_impact}
                </p>
              </div>
            </div>

            {simulationData.risk_impacts.length > 0 && (
              <div className="space-y-2">
                <div className="telemetry-label">Risk Delta</div>
                {simulationData.risk_impacts.map((risk, idx) => (
                  <div key={idx} className="recessed-oled p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-ink-primary">
                        {risk.area}
                      </span>
                      <LedBadge
                        label={risk.severity}
                        color={
                          risk.severity === 'critical' || risk.severity === 'high'
                            ? 'crimson'
                            : risk.severity === 'medium'
                              ? 'amber'
                              : 'cyan'
                        }
                        size="xs"
                      />
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">{risk.explanation}</p>
                  </div>
                ))}
              </div>
            )}

            {simulationData.recommended_actions.length > 0 && (
              <div className="recessed-oled p-3">
                <div className="telemetry-label mb-1.5">Recommended Actions</div>
                <ul className="space-y-1 text-xs text-ink-secondary">
                  {simulationData.recommended_actions.map((action, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-signal-orange" />
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="rounded-[2px] border border-signal-amber/30 bg-signal-amber/[0.06] p-2.5 font-mono text-[10px] text-[#b45309]">
              Simulation Only: {simulationData.epistemic_note}
            </p>
          </div>
        )}
      </div>
    </EjectingSlotDrawer>
  );
}
