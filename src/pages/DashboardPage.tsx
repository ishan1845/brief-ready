import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { OverviewBentoGrid } from '../components/dashboard/OverviewBentoGrid';
import { RecentProjectsTable } from '../components/dashboard/RecentProjectsTable';
import { ErrorBanner } from '../components/common/ErrorBanner';
import {
  useDashboardMetrics,
  useDeleteProject,
  useProjectsList,
} from '../hooks/useProjects';

export function DashboardPage() {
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
      title="Dashboard"
      subtitle="Overview of your client requests, clarity scores, and briefs."
      actions={
        <Link to="/analysis" className="btn-primary">
          <Plus className="h-4 w-4 text-sunshine" />
          <span>Analyze Request</span>
        </Link>
      }
    >
      <div className="space-y-5">
        {(metricsQuery.error || projectsQuery.error) && (
          <ErrorBanner
            error={metricsQuery.error || projectsQuery.error}
            title="Could not load workspace"
            onRetry={() => {
              void metricsQuery.refetch();
              void projectsQuery.refetch();
            }}
          />
        )}

        <OverviewBentoGrid metrics={metricsQuery.data} isLoading={metricsQuery.isLoading} />

        <section className="overflow-hidden rounded-[24px] border border-line-subtle bg-white shadow-bento">
          <div className="flex flex-col gap-3 border-b border-line-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-ink-primary">Your Projects</h2>
              <p className="text-xs text-ink-secondary">
                Click any project to review quotes, answer open questions, or export PDF.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1 sm:w-56 sm:flex-none">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search projects…"
                  className="bento-pill-input py-2 pl-10 text-xs"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bento-pill-input w-auto py-2 text-xs font-medium"
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                <option value="analyzed">Analyzed</option>
                <option value="in_review">In review</option>
                <option value="clarification_pending">Needs client reply</option>
                <option value="ready_for_export">Ready to export</option>
                <option value="exported">Exported</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bento-pill-input w-auto py-2 text-xs font-medium"
                aria-label="Sort projects"
              >
                <option value="updated_desc">Newest first</option>
                <option value="readiness_desc">Highest readiness</option>
                <option value="readiness_asc">Lowest readiness</option>
              </select>
            </div>
          </div>

          <RecentProjectsTable
            projects={projectsQuery.data ?? []}
            isLoading={projectsQuery.isLoading}
            onDelete={handleDelete}
            deletingId={deleteMutation.isPending ? (deleteMutation.variables ?? null) : null}
          />
        </section>
      </div>
    </AppShell>
  );
}
