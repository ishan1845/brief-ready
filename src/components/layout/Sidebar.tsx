import { NavLink, Link } from 'react-router-dom';
import {
  ArrowRight,
  FileDown,
  FilePenLine,
  LayoutDashboard,
  RefreshCw,
  ScanSearch,
  Sparkles,
  X,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analysis', label: 'Analyze Request', icon: ScanSearch },
  { to: '/brief', label: 'Brief Studio', icon: FilePenLine },
  { to: '/exports', label: 'Export & History', icon: FileDown },
];

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { sessionId, activeProjectId, regenerateGuestSession, notify } = useWorkspace();

  const handleResetSession = () => {
    regenerateGuestSession();
    notify('Started a fresh guest workspace session.', 'cyan');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-graphite-900 px-4 py-5 text-white">
      {/* Brand */}
      <div className="mb-7 flex items-center justify-between px-2">
        <Link to="/" onClick={onCloseMobile} className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sunshine text-graphite-900 shadow-pill">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-bold tracking-tight text-white">
              Brief<span className="text-sunshine">Ready</span>
            </span>
            <span className="block text-xs text-white/50">AstroHack_R45</span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-full p-1.5 text-white/60 hover:bg-graphite-800 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Nav */}
      <div className="flex-1 space-y-1.5 overflow-y-auto">
        <div className="mb-2 px-3 text-xs font-medium text-white/40">Workspace</div>
        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const target =
              (item.to === '/brief' || item.to === '/exports') && activeProjectId
                ? `${item.to}/${activeProjectId}`
                : item.to;

            return (
              <NavLink
                key={item.to}
                to={target}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-graphite-900 shadow-pill'
                      : 'text-white/75 hover:bg-graphite-800 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-graphite-900' : 'text-white/60'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Signature Sunshine Yellow Quick-Action Card */}
        <div className="mt-6 rounded-[24px] bg-sunshine p-4 text-graphite-900 shadow-bento">
          <div className="text-xs font-semibold uppercase tracking-wide text-graphite-900/70">
            Quick Action
          </div>
          <h3 className="mt-1 text-base font-bold leading-snug">
            Got a messy client message?
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-graphite-900/80">
            Paste it verbatim to separate facts, unclear asks, and missing decisions.
          </p>
          <Link
            to="/analysis"
            onClick={onCloseMobile}
            className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-graphite-900 px-4 py-2.5 text-xs font-semibold text-white transition-transform hover:bg-graphite-800 active:scale-[0.98]"
          >
            <span>New Analysis</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Guest Workspace Pill */}
      <div className="mt-5 rounded-[20px] border border-white/10 bg-graphite-800 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#86EFAC]">
            <span className="h-2 w-2 rounded-full bg-[#4ADE80]" />
            Guest Workspace
          </span>
          <button
            type="button"
            onClick={handleResetSession}
            className="rounded-full p-1 text-white/50 transition-colors hover:bg-white/10 hover:text-sunshine"
            title="Create a new anonymous guest session ID"
            aria-label="Reset guest session"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="mt-1 text-xs text-white/55">No login needed. Saved per browser.</p>
        <div
          className="mt-2 truncate rounded-full bg-graphite-900/70 px-2.5 py-1 font-mono text-[11px] text-white/60"
          title={`X-Session-Id: ${sessionId}`}
        >
          {sessionId}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-[264px] shrink-0 lg:block">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-graphite-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[280px] max-w-[85vw] shadow-bento-dark">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
