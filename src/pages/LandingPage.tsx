import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FileDown,
  HelpCircle,
  MessageSquareText,
  Quote,
  ShieldCheck,
  Slash,
  Sparkles,
} from 'lucide-react';
import { LandingNavbar } from '../components/layout/LandingNavbar';

export function LandingPage() {
  const navigate = useNavigate();

  const startGuest = () => navigate('/analysis');

  return (
    <div className="min-h-screen bg-cloud text-ink-primary">
      <LandingNavbar onStartGuest={startGuest} />

      {/* Deep Graphite Hero */}
      <section className="bg-graphite-900 pb-20 pt-14 text-white sm:pt-20 lg:pb-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-graphite-800 px-4 py-1.5 text-xs font-semibold text-sunshine">
              <Sparkles className="h-3.5 w-3.5" />
              Zero login wall · Instant guest workspace
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Turn messy client chats into{' '}
              <span className="text-sunshine">crystal-clear briefs</span> without guessing.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
              BriefReady reads raw emails, WhatsApp threads, and notes — separates what is{' '}
              <strong className="text-white">Confirmed</strong>, what is{' '}
              <strong className="text-sunshine">Unclear</strong>, and what is still{' '}
              <strong className="text-white">To be confirmed</strong>, with every claim linked to
              the exact client quote.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="button" onClick={startGuest} className="btn-sunshine px-7 py-3.5 text-sm">
                <span>Start Free Analysis</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link to="/dashboard" className="btn-ghost-dark px-6 py-3.5 text-sm">
                Open Dashboard
              </Link>
            </div>
          </motion.div>

          {/* Rounded Bento Preview Card (purely illustrative product structure, no fake metrics) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="rounded-[28px] bg-cloud p-4 text-ink-primary shadow-bento-dark sm:p-5">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="text-xs font-bold text-ink-secondary">
                  How BriefReady classifies every line
                </span>
                <span className="rounded-full bg-sunshine px-2.5 py-0.5 text-[11px] font-bold text-graphite-900">
                  Quote-linked
                </span>
              </div>

              <div className="space-y-3">
                <div className="rounded-[20px] bg-white p-4 shadow-bento">
                  <span className="pill-confirmed">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Confirmed
                  </span>
                  <p className="mt-2 text-sm font-semibold text-ink-primary">
                    Explicitly requested by client
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Anchored verbatim with exact character offsets.
                  </p>
                </div>

                <div className="rounded-[20px] bg-white p-4 shadow-bento">
                  <span className="pill-unclear">
                    <HelpCircle className="h-3.5 w-3.5" />
                    Unclear
                  </span>
                  <p className="mt-2 text-sm font-semibold text-ink-primary">
                    Vague words like “modern”, “maybe”, or “ASAP”
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Flagged automatically with a ready question to ask.
                  </p>
                </div>

                <div className="rounded-[20px] bg-white p-4 shadow-bento">
                  <span className="pill-missing">Missing</span>
                  <p className="mt-2 text-sm font-semibold text-ink-primary">
                    Unmentioned budget, deadline, or owner
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Always labeled honestly as “To be confirmed”.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works — 3 Simple Steps */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <span className="inline-flex rounded-full bg-sunshine px-3.5 py-1 text-xs font-bold text-graphite-900">
            3 Simple Steps
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink-primary">
            From raw message to client-ready brief in under a minute
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              step: '1',
              title: 'Paste Request',
              desc: 'Drop in an email, WhatsApp chat, or meeting notes verbatim. No formatting needed.',
              icon: MessageSquareText,
            },
            {
              step: '2',
              title: 'Review & Clarify',
              desc: 'Click any item to highlight its exact quote, spot conflicts, and draft a follow-up email.',
              icon: HelpCircle,
            },
            {
              step: '3',
              title: 'Edit & Export Brief',
              desc: 'Lock confirmed scope, test what-if changes, and download a clean A4 PDF brief.',
              icon: FileDown,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="bento-card flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-graphite-900 text-sm font-bold text-sunshine">
                    {item.step}
                  </span>
                  <Icon className="h-5 w-5 text-ink-secondary" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-ink-primary">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Honesty / Epistemic Guardrails */}
      <section id="guardrails" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="bento-card-dark p-6 sm:p-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex rounded-full bg-graphite-800 px-3.5 py-1 text-xs font-semibold text-sunshine">
                Built on Honesty
              </span>
              <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                Strict rules so AI never invents scope
              </h2>
            </div>
            <button type="button" onClick={startGuest} className="btn-sunshine">
              <span>Try It Now</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                icon: Quote,
                title: 'Verbatim quote anchoring',
                desc: 'Every Confirmed and Unclear item links directly to the client’s exact sentence and character offset.',
              },
              {
                icon: ShieldCheck,
                title: 'Explicit “To be confirmed”',
                desc: 'Missing deadlines, budgets, owners, or acceptance criteria are never guessed or silently filled in.',
              },
              {
                icon: Slash,
                title: 'No fake exclusions',
                desc: 'Unmentioned items are never auto-marked Out of Scope — only explicit exclusions or your manual edits appear there.',
              },
            ].map((rule) => {
              const Icon = rule.icon;
              return (
                <div key={rule.title} className="rounded-[20px] bg-graphite-800 p-5">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-sunshine text-graphite-900">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">{rule.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/70">{rule.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-line-subtle bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-ink-secondary sm:px-6 lg:px-8">
          <span className="font-semibold text-ink-primary">BriefReady · Team AstroHack_R45</span>
          <span>Zero Login Wall · Evidence-Backed Scope Intelligence</span>
        </div>
      </footer>
    </div>
  );
}
