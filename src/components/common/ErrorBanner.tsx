import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { API_BASE_URL, toReadableApiError } from '../../services/api';

interface ErrorBannerProps {
  error: unknown;
  title?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorBanner({
  error,
  title = 'Could not reach the backend',
  onRetry,
  className = '',
}: ErrorBannerProps) {
  if (!error) return null;
  const parsed = toReadableApiError(error);
  const Icon = parsed.isNetworkError ? WifiOff : AlertTriangle;

  const isStaleProject =
    parsed.status === 404 &&
    parsed.message.trim().toLowerCase().includes('project not found');

  return (
    <div
      className={`rounded-[20px] border border-[#FECACA] bg-[#FEF2F2] p-4 sm:p-5 ${className}`}
      role="alert"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#B91C1C] shadow-pill">
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-[#991B1B]">{title}</span>
              {parsed.status > 0 && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#B91C1C] tabular-nums">
                  HTTP {parsed.status}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#7F1D1D]">{parsed.message}</p>
            {parsed.detail && parsed.detail !== parsed.message && (
              <p className="mt-1 break-words font-mono text-xs text-[#991B1B]/80">
                {parsed.detail}
              </p>
            )}
            {parsed.isNetworkError && (
              <p className="mt-2 text-xs text-[#991B1B]">
                Make sure your FastAPI server is running at{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold">
                  {API_BASE_URL}
                </code>
                . BriefReady never displays fake fallback AI results.
              </p>
            )}
            {parsed.status === 404 && parsed.message.trim().toLowerCase() === 'not found' && (
              <p className="mt-2 text-xs text-[#991B1B]">
                A server responded at{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono">{API_BASE_URL}</code>
                , but it does not expose BriefReady&apos;s <code>/api/v1/*</code> routes. Check{' '}
                <code>VITE_API_BASE_URL</code> in <code>.env</code>.
              </p>
            )}
            {isStaleProject && (
              <p className="mt-2 text-xs text-[#991B1B]">
                This link points to an older project ID that is no longer stored in your current
                workspace. Start fresh in{' '}
                <Link to="/analysis" className="font-semibold underline">
                  New Analysis
                </Link>{' '}
                or visit your{' '}
                <Link to="/dashboard" className="font-semibold underline">
                  Dashboard
                </Link>
                .
              </p>
            )}
          </div>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="btn-danger-soft shrink-0 px-4 py-2 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        )}
      </div>
    </div>
  );
}
