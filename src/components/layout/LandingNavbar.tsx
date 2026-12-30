import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, Sparkles, X } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';

interface LandingNavbarProps {
  onStartGuest: () => void;
}

export function LandingNavbar({ onStartGuest }: LandingNavbarProps) {
  const { apiStatus } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-graphite-900/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sunshine text-graphite-900 shadow-pill">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-bold tracking-tight text-white">
              Brief<span className="text-sunshine">Ready</span>
            </span>
            <span className="block text-xs text-white/55">Team AstroHack_R45</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-graphite-800 p-1.5 md:flex">
          <a
            href="#how-it-works"
            className="rounded-full px-4 py-1.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            How It Works
          </a>
          <a
            href="#guardrails"
            className="rounded-full px-4 py-1.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            Honesty Rules
          </a>
          <Link
            to="/dashboard"
            className="rounded-full px-4 py-1.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            Dashboard
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
              apiStatus === 'online'
                ? 'border-[#15803D]/40 bg-[#15803D]/15 text-[#86EFAC]'
                : apiStatus === 'offline'
                  ? 'border-sunshine/40 bg-sunshine/10 text-sunshine'
                  : 'border-white/15 bg-graphite-800 text-white/70'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                apiStatus === 'online'
                  ? 'bg-[#4ADE80]'
                  : apiStatus === 'offline'
                    ? 'bg-sunshine'
                    : 'bg-white/60 animate-pulse'
              }`}
            />
            <span>
              {apiStatus === 'online'
                ? 'API Connected'
                : apiStatus === 'offline'
                  ? 'Backend Offline'
                  : 'Connecting…'}
            </span>
          </span>

          <button type="button" onClick={onStartGuest} className="btn-sunshine">
            <span>Start Free Analysis</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="btn-ghost-dark p-2.5 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-graphite-900 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <a
              href="#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-full px-4 py-2.5 text-sm font-medium text-white/85 hover:bg-graphite-800"
            >
              How It Works
            </a>
            <a
              href="#guardrails"
              onClick={() => setMobileOpen(false)}
              className="rounded-full px-4 py-2.5 text-sm font-medium text-white/85 hover:bg-graphite-800"
            >
              Honesty Rules
            </a>
            <Link
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="rounded-full px-4 py-2.5 text-sm font-medium text-white/85 hover:bg-graphite-800"
            >
              Open Dashboard
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartGuest();
              }}
              className="btn-sunshine mt-2 w-full"
            >
              <span>Start Free Analysis</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
