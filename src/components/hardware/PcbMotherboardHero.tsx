import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, FileDown, ShieldAlert, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface PcbMotherboardHeroProps {
  onStartGuest: () => void;
}

const LEFT_CARTRIDGE_SETS = [
  [
    { slot: 'BAY 01', label: 'CLIENT EMAIL', led: '#eb4924' },
    { slot: 'BAY 02', label: 'WHATSAPP THREAD', led: '#16a34a' },
    { slot: 'BAY 03', label: 'RFP EXCERPTS', led: '#d97706' },
  ],
  [
    { slot: 'BAY 01', label: 'CONFIRMED SCOPE', led: '#16a34a' },
    { slot: 'BAY 02', label: 'SPAN ANCHORS', led: '#eb4924' },
    { slot: 'BAY 03', label: 'TBC SENTINEL', led: '#d97706' },
  ],
  [
    { slot: 'BAY 01', label: 'CONTRADICTIONS', led: '#dc2626' },
    { slot: 'BAY 02', label: 'CLARIFICATIONS', led: '#eb4924' },
    { slot: 'BAY 03', label: 'DELIVERABLES', led: '#16a34a' },
  ],
];

const RIGHT_MODULES = [
  {
    code: 'MON-01',
    title: 'SPAN MONITOR',
    detail: 'Exact [start:end] verbatim quote lock',
    led: '#eb4924',
    icon: CheckCircle2,
  },
  {
    code: 'RAD-02',
    title: 'RISK RADAR',
    detail: 'Flags conflicts & TBC unknowns',
    led: '#d97706',
    icon: ShieldAlert,
  },
  {
    code: 'EXP-03',
    title: 'BRIEF EXPORT',
    detail: 'Print-ready PDF, MD & JSON output',
    led: '#16a34a',
    icon: FileDown,
  },
];

export function PcbMotherboardHero({ onStartGuest }: PcbMotherboardHeroProps) {
  const [setIndex, setSetIndex] = useState(0);
  const [ejected, setEjected] = useState(false);

  // Cycle left physical cartridge rack smoothly like theme.mp4 00:07-00:18
  useEffect(() => {
    const interval = window.setInterval(() => {
      setSetIndex((prev) => (prev + 1) % LEFT_CARTRIDGE_SETS.length);
    }, 3400);
    return () => window.clearInterval(interval);
  }, []);

  // Trigger the bottom slot drawer ejection just like theme.mp4 00:20-00:26
  useEffect(() => {
    const timer = window.setTimeout(() => setEjected(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const activeCartridges = LEFT_CARTRIDGE_SETS[setIndex] ?? LEFT_CARTRIDGE_SETS[0]!;

  return (
    <section className="relative overflow-hidden border-b border-chassis-700 bg-[#e2e4e6]">
      {/* Subtle machined grid */}
      <div className="pointer-events-none absolute inset-0 bg-pcb-grid bg-[length:32px_32px] opacity-80" />

      {/* Center soft overhead ceramic lighting */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 65% at 50% 42%, rgba(255,255,255,0.65), transparent 72%)',
        }}
      />

      {/* Etched SVG Motherboard Circuit Traces with traveling safety-orange pulses */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1440 720"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Static etched metallic traces */}
        <g stroke="#c4c8cd" strokeWidth="1.6" strokeLinecap="round">
          {/* Left radiating traces */}
          <path d="M 520 260 H 380 L 320 200 H 120" />
          <path d="M 520 320 H 330 L 290 360 H 90" />
          <path d="M 520 380 H 390 L 320 450 H 130" />
          <path d="M 520 430 H 430 L 360 510 H 190" />
          {/* Right radiating traces */}
          <path d="M 920 260 H 1060 L 1120 200 H 1320" />
          <path d="M 920 320 H 1110 L 1150 360 H 1350" />
          <path d="M 920 380 H 1050 L 1120 450 H 1310" />
          <path d="M 920 430 H 1010 L 1080 510 H 1250" />
          {/* Top / Bottom bus lines */}
          <path d="M 620 140 V 80 L 560 20" />
          <path d="M 820 140 V 80 L 880 20" />
          <path d="M 480 610 H 960" />
        </g>

        {/* Etched via solder pads */}
        <g fill="#f3f4f5" stroke="#b6bbc1" strokeWidth="1.5">
          <circle cx="380" cy="260" r="4" />
          <circle cx="330" cy="320" r="4" />
          <circle cx="390" cy="380" r="4" />
          <circle cx="1060" cy="260" r="4" />
          <circle cx="1110" cy="320" r="4" />
          <circle cx="1050" cy="380" r="4" />
        </g>

        {/* Animated safety vermilion-orange data pulses traveling from CPU outward */}
        <motion.path
          d="M 520 260 H 380 L 320 200 H 120"
          stroke="#eb4924"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="44 380"
          animate={{ strokeDashoffset: [424, 0] }}
          transition={{ duration: 3.1, repeat: Infinity, ease: 'linear' }}
        />
        <motion.path
          d="M 920 320 H 1110 L 1150 360 H 1350"
          stroke="#eb4924"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="40 400"
          animate={{ strokeDashoffset: [440, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'linear', delay: 0.7 }}
        />
        <motion.path
          d="M 520 380 H 390 L 320 450 H 130"
          stroke="#eb4924"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="36 410"
          animate={{ strokeDashoffset: [446, 0] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'linear', delay: 1.4 }}
        />
        <motion.path
          d="M 920 260 H 1060 L 1120 200 H 1320"
          stroke="#16a34a"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="34 400"
          animate={{ strokeDashoffset: [434, 0] }}
          transition={{ duration: 4.1, repeat: Infinity, ease: 'linear', delay: 0.3 }}
        />
      </svg>

      {/* Main 3-column PCB motherboard assembly matching theme.mp4 */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* LEFT COLUMN: Sliding Hardware Cartridge Rack (exact theme.mp4 motion) */}
          <div className="order-2 space-y-3.5 lg:order-1 lg:col-span-3">
            <div className="mb-1 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
              <span>Input Cartridge Bay</span>
              <span className="text-signal-orange">● SYNC</span>
            </div>

            {activeCartridges.map((cart, idx) => (
              <div
                key={`${idx}-slot`}
                className="relative overflow-hidden rounded-[6px] border border-chassis-700 bg-[#d5d8dc] p-1.5 shadow-recessed"
              >
                <motion.div
                  key={`${setIndex}-${cart.label}`}
                  initial={{ x: -34, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 26,
                    delay: idx * 0.14,
                  }}
                  className="flex flex-col justify-between rounded-[4px] border border-[#c3c7cc] bg-gradient-to-b from-[#f7f8f9] to-[#e9ebee] px-3.5 py-3 shadow-cartridge"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] tracking-[0.16em] text-ink-dim">
                      {cart.slot}
                    </span>
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: cart.led,
                        boxShadow: `0 0 6px ${cart.led}`,
                      }}
                    />
                  </div>
                  {/* Signature black recessed cartridge grip bar from theme.mp4 */}
                  <div className="my-2.5 h-2.5 w-3/5 rounded-[2px] bg-gradient-to-b from-[#2f3338] to-[#1e2124] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]" />
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-primary">
                    {cart.label}
                  </div>
                </motion.div>
              </div>
            ))}
          </div>

          {/* CENTER COLUMN: Raised Central CPU Unit + Ejecting Bottom Slot Drawer */}
          <div className="order-1 flex flex-col items-center lg:order-2 lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[500px] rounded-[18px] border border-[#c1c5ca] bg-gradient-to-b from-[#f5f6f7] via-[#ecedf0] to-[#e1e3e6] p-3 shadow-chassis-deep"
            >
              {/* Outer chassis corner rivets */}
              <span className="rivet pointer-events-none absolute left-3.5 top-3.5" />
              <span className="rivet pointer-events-none absolute right-3.5 top-3.5" />
              <span className="rivet pointer-events-none absolute bottom-3.5 left-3.5" />
              <span className="rivet pointer-events-none absolute bottom-3.5 right-3.5" />

              {/* Inner CPU molded bezel */}
              <div className="rounded-[12px] border border-[#c7cbcf] bg-gradient-to-b from-[#f8f9fa] to-[#eaeced] px-6 py-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-2px_6px_rgba(0,0,0,0.04)] sm:px-9 sm:py-8">
                {/* Tiny glowing safety-orange LED bar (theme.mp4 top-left of bezel) */}
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-6 rounded-full bg-signal-orange shadow-led-orange animate-led-pulse" />
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-dim">
                      Unit BR-01 · Guest Bay Ready
                    </span>
                  </div>
                  <span className="rounded-[2px] border border-chassis-700 bg-chassis-900 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-muted">
                    AstroHack_R45
                  </span>
                </div>

                {/* Title + octagonal chip emblem */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold uppercase leading-[1.08] tracking-[0.06em] text-ink-primary sm:text-[32px]">
                      The Scope
                      <br />
                      Computer
                    </h1>
                  </div>
                  <div className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border border-[#c5c9ce] bg-[#e6e8ea] shadow-recessed">
                    <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none" aria-hidden="true">
                      <polygon
                        points="11,3 25,3 33,11 33,25 25,33 11,33 3,25 3,11"
                        fill="#2d3136"
                      />
                      <circle cx="18" cy="18" r="4.5" fill="none" stroke="#f3f4f5" strokeWidth="1.5" />
                      <circle cx="18" cy="18" r="1.8" fill="#eb4924" />
                    </svg>
                  </div>
                </div>

                {/* Recessed display readout well */}
                <div className="recessed-oled mt-6 px-4 py-3.5 text-center">
                  <p className="font-mono text-[11px] leading-relaxed text-ink-secondary">
                    Turn raw client emails & chats into verbatim-anchored project briefs.
                    Unknowns stay honestly tagged{' '}
                    <span className="rounded-[2px] border border-signal-amber/40 bg-signal-amber/10 px-1.5 py-0.5 font-semibold text-[#b45309]">
                      To be confirmed
                    </span>
                    .
                  </p>
                </div>

                {/* Signature dark graphite push-button flanked by mechanical side clamps */}
                <div className="mt-6 flex items-center justify-center gap-2.5">
                  <span
                    className="hidden h-7 w-2 rounded-[2px] border border-chassis-600 bg-chassis-750 shadow-recessed sm:block"
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    onClick={onStartGuest}
                    className="tactile-btn-primary px-6 py-3 text-[11px]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-signal-orange" />
                    <span>Start Free Analysis</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <span
                    className="hidden h-7 w-2 rounded-[2px] border border-chassis-600 bg-chassis-750 shadow-recessed sm:block"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </motion.div>

            {/* Ejecting Bottom Slot Drawer — exact match to theme.mp4 00:20-00:26 */}
            <div className="mt-6 flex w-full max-w-[300px] flex-col items-center">
              {/* Recessed horizontal slot mouth */}
              <div className="relative z-20 h-2.5 w-full rounded-full border border-[#b4b9bf] bg-gradient-to-b from-[#2f3338] to-[#575d66] shadow-[inset_0_2px_4px_rgba(0,0,0,0.45),0_1px_0_rgba(255,255,255,0.9)]" />

              {/* Ejected rounded ticket card sliding downward from slot */}
              <div className="-mt-1 w-[86%] overflow-hidden px-1 pb-4">
                <motion.div
                  initial={{ y: -96, opacity: 0.2 }}
                  animate={ejected ? { y: 0, opacity: 1 } : { y: -96, opacity: 0.2 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                  className="rounded-b-[10px] border border-t-0 border-[#c3c7cc] bg-gradient-to-b from-white to-[#f0f2f3] px-5 py-4 text-center shadow-chassis"
                >
                  <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-dim">
                    Guest Workspace · No Login
                  </div>
                  <div className="mt-1 font-display text-sm font-semibold text-ink-primary">
                    Instant Access Bay
                  </div>
                  <Link
                    to="/dashboard"
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-[3px] border border-chassis-600 bg-[#f4f5f6] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-primary transition-colors hover:border-signal-orange hover:text-signal-orange"
                  >
                    <span>Open Dashboard</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Horizontal Telemetry Module Cards */}
          <div className="order-3 space-y-3.5 lg:col-span-3">
            <div className="mb-1 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
              <span>Output Modules</span>
              <span>3 ACTIVE</span>
            </div>

            {RIGHT_MODULES.map((mod, idx) => {
              const Icon = mod.icon;
              return (
                <motion.div
                  key={mod.code}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.25 + idx * 0.12 }}
                  className="rounded-[6px] border border-[#c3c7cc] bg-gradient-to-b from-[#f7f8f9] to-[#e9ebee] p-3.5 shadow-cartridge"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: mod.led,
                          boxShadow: `0 0 6px ${mod.led}`,
                        }}
                      />
                      <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-dim">
                        {mod.code}
                      </span>
                    </div>
                    <Icon className="h-3.5 w-3.5 text-ink-muted" />
                  </div>
                  <div className="mt-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-primary">
                    {mod.title}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                    {mod.detail}
                  </p>
                  <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-chassis-750">
                    <motion.div
                      animate={{ x: ['-60%', '100%'] }}
                      transition={{
                        duration: 2.8 + idx * 0.5,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="h-full w-1/2 rounded-full"
                      style={{ backgroundColor: mod.led }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
