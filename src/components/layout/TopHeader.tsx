import { Menu, RefreshCw } from 'lucide-react';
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
    <header className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-line-subtle bg-cloud/90 px-4 py-4 backdrop-blur-md sm:px-7">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="btn-secondary p-2.5 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 truncate text-sm text-ink-secondary">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => void recheckApiHealth()}
          className={`hidden items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors sm:inline-flex ${
            apiStatus === 'online'
              ? 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]'
              : apiStatus === 'offline'
                ? 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]'
                : 'border-line-subtle bg-white text-ink-secondary'
          }`}
          title={`API: ${apiBaseUrl} — click to recheck`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              apiStatus === 'online'
                ? 'bg-[#15803D]'
                : apiStatus === 'offline'
                  ? 'bg-[#D97706]'
                  : 'bg-ink-muted animate-pulse'
            }`}
          />
          <span>
            {apiStatus === 'online'
              ? 'API Online'
              : apiStatus === 'offline'
                ? 'API Offline'
                : 'Checking…'}
          </span>
          <RefreshCw className="h-3 w-3 opacity-70" />
        </button>

        {actions}
      </div>
    </header>
  );
}
