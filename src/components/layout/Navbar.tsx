import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowRight, Menu, X } from 'lucide-react';
import { LedBadge } from '../hardware/LedBadge';
import { useWorkspace } from '../../context/WorkspaceContext';

interface NavbarProps {
  onStartGuest: () => void;
}

export function Navbar({ onStartGuest }: NavbarProps) {
  const { apiStatus } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-chassis-700 bg-[#e8eaec]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-chassis-600 bg-white shadow-tactile">
            <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none" aria-hidden="true">
              <polygon points="9,2 19,2 26,9 26,19 19,26 9,26 2,19 2,9" fill="#2d3136" />
              <circle cx="14" cy="14" r="3" fill="#eb4924" />
            </svg>
          </div>
          <div className="leading-none">
            <span className="block font-display text-sm font-bold tracking-tight text-ink-primary">
              Brief<span className="text-signal-orange">Ready</span>
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-dim">
              AstroHack_R45
            </span>
          </div>
        </Link>

        {/* Center recessed nav pill matching theme.mp4 top bar */}
        <nav className="hidden items-center gap-1 rounded-[5px] border border-chassis-700 bg-chassis-750/70 p-1 shadow-recessed md:flex">
          <a
            href="#guardrails"
            className="rounded-[3px] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-secondary transition-colors hover:bg-white hover:text-ink-primary"
          >
            Guardrails
          </a>
          <a
            href="#workflow"
            className="rounded-[3px] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-secondary transition-colors hover:bg-white hover:text-ink-primary"
          >
            Workflow
          </a>
          <Link
            to="/dashboard"
            className="rounded-[3px] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-secondary transition-colors hover:bg-white hover:text-ink-primary"
          >
            Dashboard
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LedBadge
            label={
              apiStatus === 'online'
                ? 'API ONLINE'
                : apiStatus === 'offline'
                  ? 'API OFFLINE'
                  : 'PROBING'
            }
            color={
              apiStatus === 'online'
                ? 'emerald'
                : apiStatus === 'offline'
                  ? 'amber'
                  : 'cyan'
            }
            pulse={apiStatus === 'checking'}
            size="xs"
          />

          <Link
            to="/dashboard?auth=optional"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-secondary transition-colors hover:text-ink-primary"
            title="Optional account sign-in (not required for Guest Workspace)"
          >
            <Lock className="h-3 w-3" />
            <span>Login</span>
          </Link>

          <button type="button" onClick={onStartGuest} className="tactile-btn-primary py-2 text-[10px]">
            <span>Start Free Analysis</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="tactile-btn px-2 py-1.5 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-chassis-700 bg-chassis-900 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <a
              href="#guardrails"
              onClick={() => setMobileOpen(false)}
              className="font-mono text-xs uppercase tracking-[0.12em] text-ink-secondary"
            >
              Guardrails
            </a>
            <a
              href="#workflow"
              onClick={() => setMobileOpen(false)}
              className="font-mono text-xs uppercase tracking-[0.12em] text-ink-secondary"
            >
              Workflow
            </a>
            <Link
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="font-mono text-xs uppercase tracking-[0.12em] text-ink-secondary"
            >
              Guest Dashboard
            </Link>
            <Link
              to="/dashboard?auth=optional"
              onClick={() => setMobileOpen(false)}
              className="font-mono text-xs uppercase tracking-[0.12em] text-ink-muted"
            >
              Optional Login
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartGuest();
              }}
              className="tactile-btn-primary mt-1 w-full"
            >
              Start Free Analysis
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
