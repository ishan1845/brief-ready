import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';
import { API_BASE_URL, toReadableApiError } from '../../services/api';

interface ErrorBannerProps {
  error: unknown;
  title?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorBanner({
  error,
  title = 'Backend Signal Fault',
  onRetry,
  className = '',
}: ErrorBannerProps) {
  if (!error) return null;
  const parsed = toReadableApiError(error);
  const Icon = parsed.isNetworkError ? WifiOff : AlertTriangle;

  return (
    <div
      className={`rounded-[6px] border border-signal-crimson/40 bg-[#fef2f2] p-4 shadow-chassis ${className}`}
      role="alert"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-signal-crimson/35 bg-white text-signal-crimson shadow-tactile">
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b91c1c]">
                {title}
              </span>
              {parsed.status > 0 && (
                <span className="rounded-[2px] border border-signal-crimson/35 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#b91c1c]">
                  HTTP {parsed.status}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs font-medium text-ink-primary">{parsed.message}</p>
            {parsed.detail && parsed.detail !== parsed.message && (
              <p className="mt-1 break-words font-mono text-[11px] text-ink-secondary">
                {parsed.detail}
              </p>
            )}
            {parsed.isNetworkError && (
              <p className="mt-2 font-mono text-[10px] text-ink-secondary">
                Tip: Start the BriefReady FastAPI backend and verify{' '}
                <code className="font-semibold text-[#c23b1c]">VITE_API_BASE_URL</code>{' '}
                (currently <code className="font-semibold text-[#c23b1c]">{API_BASE_URL}</code>
                ). No fake results are substituted.
              </p>
            )}
            {parsed.status === 404 &&
              parsed.message.trim().toLowerCase() === 'not found' && (
              <p className="mt-2 font-mono text-[10px] text-ink-secondary">
                Route mismatch: A server responded at{' '}
                <code className="font-semibold text-[#c23b1c]">{API_BASE_URL}</code>, but it does
                not expose BriefReady&apos;s <code className="font-semibold">/api/v1/*</code>{' '}
                endpoints. Check if another FastAPI app is using that port, or update{' '}
                <code className="font-semibold">VITE_API_BASE_URL</code> in <code>.env</code>.
              </p>
            )}
            {parsed.status === 404 &&
              parsed.message.trim().toLowerCase().includes('project not found') && (
              <p className="mt-2 font-mono text-[10px] text-ink-secondary">
                This URL points to a project ID that no longer exists in your current guest
                workspace (for example, after a database reset or session rotation). Go to{' '}
                <a href="/analysis" className="font-semibold text-[#c23b1c] underline">
                  New Analysis
                </a>{' '}
                or{' '}
                <a href="/dashboard" className="font-semibold text-[#c23b1c] underline">
                  Dashboard
                </a>{' '}
                to continue.
              </p>
            )}
          </div>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="tactile-btn-crimson shrink-0 py-1.5 text-[10px]"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Retry</span>
          </button>
        )}
      </div>
    </div>
  );
}
