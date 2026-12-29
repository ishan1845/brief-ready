import React from 'react';
import { Menu, RefreshCw, Plus, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LedBadge } from '../hardware/LedBadge';
import { useWorkspace } from '../../context/WorkspaceContext';

interface TopHeaderProps {
  title: string;
  subtitle?: string;
  onOpenMobileMenu: () => void;
  actions?: React.ReactNode;
}

export function TopHeader({
  title,
  subtitle,
  onOpenMobileMenu,
  actions,
}: TopHeaderProps) {
  const { apiStatus, apiBaseUrl, recheckApiHealth } = useWorkspace();

  return (
    <header className="no-print sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-chassis-700 bg-[#eceeef]/92 px-4 py-2.5 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="tactile-btn px-2 py-1.5 lg:hidden"
          aria-label="Open navigation sidebar"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate font-display text-base font-semibold tracking-tight text-ink-primary sm:text-lg">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void recheckApiHealth()}
          className="hidden items-center gap-1.5 rounded-[3px] border border-transparent p-0.5 transition-colors hover:border-chassis-600 sm:inline-flex"
          title={`FastAPI endpoint: ${apiBaseUrl} (click to probe health)`}
        >
          <LedBadge
            label={
              apiStatus === 'online'
                ? 'FASTAPI ONLINE'
                : apiStatus === 'offline'
                  ? 'FASTAPI UNREACHABLE'
                  : 'PROBING API'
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
          <RefreshCw className="h-3 w-3 text-ink-dim" />
        </button>

        <Link to="/analysis" className="tactile-btn-primary py-1.5 text-[10px]">
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">New Analysis</span>
        </Link>

        <Link
          to="/dashboard?auth=optional"
          className="hidden items-center gap-1 rounded-[4px] border border-chassis-600 bg-white px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-secondary shadow-tactile transition-colors hover:border-chassis-500 hover:text-ink-primary md:inline-flex"
          title="Guest Workspace active — sign in is optional"
        >
          <Lock className="h-3 w-3" />
          <span>Sign In</span>
        </Link>

        {actions}
      </div>
    </header>
  );
}
