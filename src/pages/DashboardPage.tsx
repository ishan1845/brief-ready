import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { OverviewCards } from '../components/dashboard/OverviewCards';
import { RecentProjectsTable } from '../components/dashboard/RecentProjectsTable';
import { HardwareCard } from '../components/hardware/HardwareCard';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LedBadge } from '../components/hardware/LedBadge';
import {
  useDashboardMetrics,
  useDeleteProject,
  useProjectsList,
} from '../hooks/useProjects';
import { useWorkspace } from '../context/WorkspaceContext';

export function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const showAuthNotice = searchParams.get('auth') === 'optional';
  const { sessionId, apiBaseUrl } = useWorkspace();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('updated_desc');

  const metricsQuery = useDashboardMetrics();
  const projectsQuery = useProjectsList({
    search: search.trim() || undefined,
    status: statusFilter,
    sort: sortBy,
  });
  const deleteMutation = useDeleteProject();

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this project from your guest workspace?')) {
      void deleteMutation.mutateAsync(id);
    }
  };

  return (
    <AppShell
      title="Workspace Dashboard"
      subtitle={`Guest Bay · X-Session-Id: ${sessionId}`}
      actions={
        <Link to="/analysis" className="tactile-btn-primary py-1.5 text-[10px]">
          <Plus className="h-3.5 w-3.5" />
          <span>Analyze Request</span>
        </Link>
      }
    >
      <div className="space-y-5">
        {showAuthNotice && (
          <div className="chassis-panel flex flex-wrap items-center justify-between gap-3 border-signal-orange/35 bg-white p-4">
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-4 w-4 text-[#c23b1c]" />
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#c23b1c]">
                  Zero Login Wall Active — Account Sign-In Optional
                </div>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  You already have full access inside your anonymous Guest Workspace (
                  <code className="text-ink-primary">{sessionId}</code>). Connect an auth
                  provider in FastAPI whenever you want multi-device sync.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                searchParams.delete('auth');
                setSearchParams(searchParams);
              }}
              className="tactile-btn py-1.5 text-[10px]"
            >
              Dismiss
            </button>
          </div>
        )}

        {(metricsQuery.error || projectsQuery.error) && (
          <ErrorBanner
            error={metricsQuery.error || projectsQuery.error}
            title="Could Not Load Workspace Data"
            onRetry={() => {
              void metricsQuery.refetch();
              void projectsQuery.refetch();
            }}
          />
        )}

        <OverviewCards metrics={metricsQuery.data} isLoading={metricsQuery.isLoading} />

        <HardwareCard
          code="PRJ-BAY"
          title="Recent Analyzed Projects"
          subtitle={`Synced live with ${apiBaseUrl}`}
          bodyClassName="p-0"
          headerRight={
            <LedBadge
              label={`${projectsQuery.data?.length ?? 0} RECORDS`}
              color="cyan"
              size="xs"
            />
          }
        >
          {/* Filter / search bar */}
          <div className="flex flex-col gap-3 border-b border-chassis-700 bg-chassis-850/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-dim" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search project or client..."
                className="hardware-input pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-ink-dim">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="font-mono text-[10px] uppercase">Filter</span>
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="hardware-input w-auto"
              >
                <option value="all">All Statuses</option>
                <option value="analyzed">Analyzed</option>
                <option value="in_review">In Review</option>
                <option value="clarification_pending">Awaiting Client</option>
                <option value="ready_for_export">Ready for Export</option>
                <option value="exported">Exported</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="hardware-input w-auto"
              >
                <option value="updated_desc">Latest Updated</option>
                <option value="readiness_desc">Highest Readiness</option>
                <option value="readiness_asc">Lowest Readiness</option>
              </select>
            </div>
          </div>

          <RecentProjectsTable
            projects={projectsQuery.data ?? []}
            isLoading={projectsQuery.isLoading}
            onDelete={handleDelete}
            deletingId={deleteMutation.isPending ? (deleteMutation.variables ?? null) : null}
          />
        </HardwareCard>
      </div>
    </AppShell>
  );
}
