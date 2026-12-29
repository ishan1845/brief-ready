import { Link } from 'react-router-dom';
import { ArrowUpRight, FileDown, FileSliders, FolderOpen, Trash2 } from 'lucide-react';
import { ProjectListItem } from '../../types/briefready';
import { LedBadge, LedColor } from '../hardware/LedBadge';
import { ReadinessMeter } from '../common/ReadinessMeter';
import { TbcBadge } from '../common/TbcBadge';
import { EmptyState } from '../common/EmptyState';
import { formatRelativeTime, isTbcValue } from '../../utils/readiness';

interface RecentProjectsTableProps {
  projects: ProjectListItem[];
  isLoading: boolean;
  onDelete: (id: string) => void;
  deletingId?: string | null;
}

const STATUS_BADGE: Record<ProjectListItem['status'], { label: string; color: LedColor }> = {
  draft: { label: 'DRAFT', color: 'muted' },
  analyzed: { label: 'ANALYZED', color: 'cyan' },
  in_review: { label: 'IN REVIEW', color: 'amber' },
  clarification_pending: { label: 'AWAITING CLIENT', color: 'amber' },
  ready_for_export: { label: 'READY', color: 'emerald' },
  exported: { label: 'EXPORTED', color: 'emerald' },
};

export function RecentProjectsTable({
  projects,
  isLoading,
  onDelete,
  deletingId,
}: RecentProjectsTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-14 w-full animate-pulse rounded-[3px] border border-chassis-700 bg-chassis-900"
          />
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="p-4">
        <EmptyState
          icon={FolderOpen}
          code="BAY_EMPTY"
          title="No projects analyzed in this guest bay yet"
          description="Paste a raw client email, chat thread, or RFP notes in Request Analysis to extract evidence-backed requirements and detect hidden contradictions."
          action={
            <Link to="/analysis" className="tactile-btn-primary">
              <span>Analyze First Request</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[780px] border-collapse text-left">
        <thead>
          <tr className="border-b border-chassis-700 bg-chassis-850">
            <th className="telemetry-label px-4 py-3">Project / Client</th>
            <th className="telemetry-label px-4 py-3">Status</th>
            <th className="telemetry-label px-4 py-3">Readiness</th>
            <th className="telemetry-label px-4 py-3">Scope Signals</th>
            <th className="telemetry-label px-4 py-3">Deadline</th>
            <th className="telemetry-label px-4 py-3">Updated</th>
            <th className="telemetry-label px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-chassis-700/70">
          {projects.map((project) => {
            const status = STATUS_BADGE[project.status] ?? {
              label: project.status.toUpperCase(),
              color: 'muted' as LedColor,
            };

            return (
              <tr
                key={project.id}
                className="group transition-colors hover:bg-white/80"
              >
                <td className="px-4 py-3.5">
                  <Link
                    to={`/brief/${project.id}`}
                    className="block font-display text-sm font-medium text-ink-primary transition-colors group-hover:text-[#c23b1c]"
                  >
                    {project.title}
                  </Link>
                  <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-ink-muted">
                    <span>{project.client_name || 'Client TBC'}</span>
                    <span className="text-ink-dim">·</span>
                    <span className="uppercase">{project.source_channel.replace('_', ' ')}</span>
                    <span className="text-ink-dim">·</span>
                    <span>r{project.revision}</span>
                  </div>
                </td>

                <td className="px-4 py-3.5">
                  <LedBadge label={status.label} color={status.color} size="xs" />
                </td>

                <td className="px-4 py-3.5">
                  <ReadinessMeter
                    score={project.readiness_score}
                    size="sm"
                    className="w-36"
                  />
                </td>

                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                    <span
                      className="rounded-[2px] border border-signal-emerald/30 bg-signal-emerald/10 px-1.5 py-0.5 text-[#15803d]"
                      title="Confirmed requirements"
                    >
                      {project.confirmed_count}C
                    </span>
                    <span
                      className="rounded-[2px] border border-signal-amber/30 bg-signal-amber/10 px-1.5 py-0.5 text-[#b45309]"
                      title="Unclear requirements"
                    >
                      {project.unclear_count}U
                    </span>
                    {project.contradiction_count > 0 && (
                      <span
                        className="rounded-[2px] border border-signal-crimson/35 bg-signal-crimson/10 px-1.5 py-0.5 text-[#b91c1c]"
                        title="Contradictions detected"
                      >
                        {project.contradiction_count}!
                      </span>
                    )}
                    {project.tbc_fields_count > 0 && (
                      <span
                        className="rounded-[2px] border border-dashed border-chassis-500 px-1.5 py-0.5 text-ink-muted"
                        title="Unresolved brief fields marked To be confirmed"
                      >
                        {project.tbc_fields_count} TBC
                      </span>
                    )}
                  </div>
                </td>

                <td className="px-4 py-3.5">
                  {isTbcValue(project.deadline) ? (
                    <TbcBadge />
                  ) : (
                    <span className="font-mono text-xs text-ink-secondary">
                      {project.deadline}
                    </span>
                  )}
                </td>

                <td className="px-4 py-3.5 font-mono text-[11px] text-ink-muted">
                  {formatRelativeTime(project.updated_at)}
                </td>

                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <Link
                      to={`/analysis/${project.id}`}
                      className="tactile-btn px-2 py-1.5 text-[10px]"
                      title="Inspect evidence & source spans"
                    >
                      Evidence
                    </Link>
                    <Link
                      to={`/brief/${project.id}`}
                      className="tactile-btn-primary px-2 py-1.5 text-[10px]"
                      title="Open in Brief Studio"
                    >
                      <FileSliders className="h-3 w-3" />
                      <span>Studio</span>
                    </Link>
                    <Link
                      to={`/exports/${project.id}`}
                      className="tactile-btn px-2 py-1.5 text-[10px]"
                      title="Export PDF"
                    >
                      <FileDown className="h-3 w-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDelete(project.id)}
                      disabled={deletingId === project.id}
                      className="tactile-btn px-2 py-1.5 text-ink-muted hover:border-signal-crimson/50 hover:text-[#b91c1c]"
                      title="Delete project"
                      aria-label={`Delete ${project.title}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
