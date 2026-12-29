import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ScanSearch,
  FileSliders,
  FileDown,
  RefreshCw,
  X,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', code: '01', icon: LayoutDashboard },
  { to: '/analysis', label: 'Request Analysis', code: '02', icon: ScanSearch },
  { to: '/brief', label: 'Brief Studio', code: '03', icon: FileSliders },
  { to: '/exports', label: 'Export & History', code: '04', icon: FileDown },
];

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { sessionId, workspaceLabel, activeProjectId, regenerateGuestSession, notify } =
    useWorkspace();

  const handleResetSession = () => {
    regenerateGuestSession();
    notify('Initialized fresh anonymous guest session.', 'cyan');
  };

  const content = (
    <div className="flex h-full flex-col border-r border-chassis-700 bg-[#e9ebed]">
      <div className="flex h-16 items-center justify-between border-b border-chassis-700 px-4">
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
              Scope Console
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-[3px] p-1 text-ink-muted hover:text-ink-primary lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="telemetry-label mb-2 px-2">Rack Modules</div>
        <nav className="space-y-1">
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
                  `group flex items-center gap-2.5 rounded-[4px] border px-2.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-all ${
                    isActive
                      ? 'border-chassis-600 bg-white text-ink-primary font-semibold shadow-tactile'
                      : 'border-transparent text-ink-secondary hover:border-chassis-700 hover:bg-[#f2f3f4] hover:text-ink-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        isActive ? 'bg-signal-orange shadow-led-orange' : 'bg-chassis-500/40'
                      }`}
                    />
                    <span className="text-[9px] text-ink-dim">{item.code}</span>
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="recessed-oled mt-6 p-3">
          <div className="telemetry-label mb-1.5">Epistemic Policy</div>
          <ul className="space-y-1.5 text-[11px] leading-snug text-ink-secondary">
            <li className="flex items-start gap-1.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-emerald" />
              <span>Verbatim span anchored</span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-amber" />
              <span>Unknowns marked TBC</span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-orange" />
              <span>No invented exclusions</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-chassis-700 bg-[#e2e4e6] p-3">
        <div className="chassis-panel p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#15803d]">
              ● Guest Workspace
            </span>
            <button
              type="button"
              onClick={handleResetSession}
              className="text-ink-dim transition-colors hover:text-signal-orange"
              title="Rotate anonymous X-Session-Id"
              aria-label="Rotate guest session ID"
            >
              <RefreshCw className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-1 truncate text-xs font-medium text-ink-primary">
            {workspaceLabel}
          </div>
          <div
            className="mt-0.5 truncate font-mono text-[10px] text-ink-dim"
            title={`X-Session-Id: ${sessionId}`}
          >
            {sessionId}
          </div>
        </div>
        <div className="mt-2 px-1 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-ink-dim">
          Optional Login · AstroHack_R45
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-graphite-900/35 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-64 max-w-[82vw] shadow-chassis-deep">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
