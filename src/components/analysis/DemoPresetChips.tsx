import { Sparkles } from 'lucide-react';
import { ProjectRecord } from '../../types/briefready';

export interface DemoInputPreset {
  id: string;
  label: string;
  channel: ProjectRecord['source_channel'];
  title: string;
  clientName: string;
  rawText: string;
}

/** Strictly populates raw input text only — never mocks AI outputs. */
export const DEMO_INPUT_PRESETS: DemoInputPreset[] = [
  {
    id: 'saas-rebrand',
    label: 'SaaS Website Email',
    channel: 'email',
    title: 'Northstar Analytics Marketing Site',
    clientName: 'Northstar Analytics',
    rawText: `Hi team,

We need a clean, modern marketing website for our B2B analytics product before our Series A announcement. Definitely needs a landing page, pricing page, and a docs portal link. Also please integrate HubSpot lead capture forms on the demo booking flow.

Ideally we launch in 3 weeks, though our legal team probably won't finalize copy until next month. For budget we're thinking something lean under $8k, but we also want custom WebGL animations and a full interactive ROI calculator if it's easy.

Please note: we do NOT need a mobile app or blog migration in phase 1. We'll decide who owns the final brand photography later this week.`,
  },
  {
    id: 'whatsapp-clinic',
    label: 'Messy WhatsApp Thread',
    channel: 'chat',
    title: 'Solis Dental Booking Portal',
    clientName: 'Solis Dental Clinic',
    rawText: `[10:12] Dr. Mehta: Hey can we build an online appointment booking site for our 2 clinics? Patients should pick a dentist and time slot.
[10:14] Dr. Mehta: Need WhatsApp reminders sent 24h before appointment.
[10:15] Reception Lead: Wait we still want patients to pay a deposit only in cash at the desk, not online.
[10:18] Dr. Mehta: Actually Stripe card payments during booking would save so many no-shows! Let's include that.
[10:21] Dr. Mehta: Keep it super simple, maybe 4 or 5 pages? Send quote asap, hoping to go live right after the festival.`,
  },
  {
    id: 'rfp-internal',
    label: 'Partial RFP Excerpt',
    channel: 'rfp',
    title: 'Kestrel Logistics Ops Dashboard',
    clientName: 'Kestrel Freight',
    rawText: `Project Scope Excerpt — Internal Operations Portal

Objective: Consolidate shipment exception tracking currently scattered across spreadsheets into one web dashboard with role-based access (Dispatcher, Manager, Read-Only Auditor).

Confirmed Integration: Must ingest tracking events via our existing REST webhook every 5 minutes and export daily CSV summaries.

Exclusion: Legacy ERP write-back is explicitly out of scope for v1.

Timeline & Commercials: Pilot review date and approved budget envelope will be shared after procurement sign-off.`,
  },
];

interface DemoPresetChipsProps {
  onSelectPreset: (preset: DemoInputPreset) => void;
  disabled?: boolean;
}

export function DemoPresetChips({ onSelectPreset, disabled }: DemoPresetChipsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
        <Sparkles className="h-3.5 w-3.5 text-[#C58E00]" />
        Try a sample message:
      </span>
      {DEMO_INPUT_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          disabled={disabled}
          onClick={() => onSelectPreset(preset)}
          className="rounded-full border border-line-subtle bg-sunshine-soft px-3.5 py-1.5 text-xs font-semibold text-graphite-900 transition-colors hover:bg-sunshine disabled:opacity-45"
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}
