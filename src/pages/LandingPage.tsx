import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  FileDown,
  FileSliders,
  Lock,
  Quote,
  ScanSearch,
  ShieldCheck,
  Slash,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { PcbMotherboardHero } from '../components/hardware/PcbMotherboardHero';
import { HardwareCard } from '../components/hardware/HardwareCard';
import { LedBadge } from '../components/hardware/LedBadge';

export function LandingPage() {
  const navigate = useNavigate();

  const handleStartGuest = () => {
    navigate('/analysis');
  };

  return (
    <div className="min-h-screen bg-chassis-950 text-ink-primary">
      <Navbar onStartGuest={handleStartGuest} />

      <main>
        <PcbMotherboardHero onStartGuest={handleStartGuest} />

        {/* Strict Epistemic Guardrails */}
        <section id="guardrails" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <LedBadge label="NON-NEGOTIABLE GUARDRAILS" color="amber" size="xs" />
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
                Built to prevent silent scope creep & AI hallucinations
              </h2>
            </div>
            <p className="max-w-md text-sm text-ink-muted">
              Generic AI summarizes blindly. BriefReady enforces epistemic contracts in every
              component, form, and export.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                code: 'RULE-01',
                title: 'Verbatim Span Anchoring',
                desc: 'Every Confirmed and Unclear item binds directly to an exact quote and [start_index, end_index] span from the client request.',
                icon: Quote,
                accent: 'emerald' as const,
              },
              {
                code: 'RULE-02',
                title: 'Honest Unknowns',
                desc: 'Missing deadlines, budgets, page counts, content owners, or DoD always render as a distinct "To be confirmed" badge.',
                icon: ShieldCheck,
                accent: 'amber' as const,
              },
              {
                code: 'RULE-03',
                title: 'Strict Out-of-Scope',
                desc: 'Unmentioned features are never auto-marked Out of Scope. Only explicit client exclusions or manual confirmations appear there.',
                icon: Slash,
                accent: 'cyan' as const,
              },
              {
                code: 'RULE-04',
                title: 'Zero Fake AI Outputs',
                desc: 'All analysis, persistence, drafts, simulations, and PDF exports flow through FastAPI with honest loading & error states.',
                icon: Lock,
                accent: 'crimson' as const,
              },
            ].map((rule) => {
              const Icon = rule.icon;
              return (
                <HardwareCard
                  key={rule.code}
                  code={rule.code}
                  title={rule.title}
                  accent={rule.accent}
                  interactive
                  showRivets
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-[3px] border border-chassis-700 bg-white text-ink-secondary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="text-xs leading-relaxed text-ink-secondary">{rule.desc}</p>
                </HardwareCard>
              );
            })}
          </div>
        </section>

        {/* 4-Stage Pipeline Workflow */}
        <section
          id="workflow"
          className="border-y border-chassis-700 bg-chassis-850/70 py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <LedBadge label="FIVE INTERCONNECTED CONSOLES" color="cyan" size="xs" />
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
                From messy thread to client-ready brief in four bays
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: 'BAY 01',
                  title: 'Guest Dashboard',
                  desc: 'Track readiness meters, open contradictions, TBC fields, and recent briefs with zero login required.',
                  icon: Cpu,
                },
                {
                  step: 'BAY 02',
                  title: 'Request Analysis',
                  desc: 'Paste raw emails or chat threads, inspect Risk Radar flags, and click cards to spotlight exact source quotes.',
                  icon: ScanSearch,
                },
                {
                  step: 'BAY 03',
                  title: 'Brief Studio',
                  desc: 'Edit overview fields, lock confirmed decisions, run What-If scope simulations, and draft clarification emails.',
                  icon: FileSliders,
                },
                {
                  step: 'BAY 04',
                  title: 'Export & History',
                  desc: 'Review the print-clean PDF sheet, export PDF/Markdown/JSON via FastAPI, and inspect revision audit logs.',
                  icon: FileDown,
                },
              ].map((bay) => {
                const Icon = bay.icon;
                return (
                  <div key={bay.step} className="recessed-oled p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#c23b1c]">
                        {bay.step}
                      </span>
                      <Icon className="h-4 w-4 text-ink-muted" />
                    </div>
                    <h3 className="mt-3 font-display text-base font-semibold text-ink-primary">
                      {bay.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                      {bay.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-chassis-600 bg-white p-6 shadow-chassis">
              <div>
                <h3 className="font-display text-lg font-semibold text-ink-primary">
                  Test BriefReady immediately in Guest Mode
                </h3>
                <p className="mt-1 text-xs text-ink-muted">
                  Anonymous workspace ID persists locally via{' '}
                  <code className="text-[#c23b1c]">X-Session-Id</code>. No account wall.
                </p>
              </div>
              <button
                type="button"
                onClick={handleStartGuest}
                className="tactile-btn-primary px-6 py-3"
              >
                <span>Start Free Analysis</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-chassis-700 bg-[#e9ebed] py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim sm:px-6 lg:px-8">
          <span>BriefReady · AI Project Clarity & Scope Intelligence</span>
          <span>Team AstroHack_R45 · Industrial Cyber-Minimal Edition</span>
        </div>
      </footer>
    </div>
  );
}
