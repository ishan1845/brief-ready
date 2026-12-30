import { Link } from 'react-router-dom';
import { ArrowRight, FileDown, FilePenLine, FolderOpen, Trash2 } from 'lucide-react';
import { ProjectListItem } from '../../types/briefready';
import { ReadinessBar } from '../common/ReadinessBar';
import { TbcPill } from '../common/TbcPill';
import { EmptyState } from '../common/EmptyState';
import { formatRelativeTime, isTbcValue } from '../../utils/readiness';

interface RecentProjectsTableProps {
  projects: ProjectListItem[];
  isLoading: boolean;
  onDelete: (id: string) => void;
  deletingId?: string | null;
}

const STATUS_PILL: Record<ProjectListItem['status'], { label: string; cls: string }> = {
  draft: { label: 'Draft', cls: 'pill-neutral' },
  analyzed: { label: 'Analyzed', cls: 'pill-unclear' },
  in_review: { label: 'In Review', cls: 'pill-unclear' },
  clarification_pending: { label: 'Needs Client Reply', cls: 'pill-missing' },
  ready_for_export: { label: 'Ready to Export', cls: 'pill-confirmed' },
  exported: { label: 'Exported', cls: 'pill-confirmed' },
};

export function RecentProjectsTable({
  projects,
  isLoading,
  onDelete,
  deletingId,
}: RecentProjectsTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 p-5">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="h-16 animate-pulse rounded-[16px] bg-cloud-100" />
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="p-5">
        <EmptyState
          icon={FolderOpen}
          title="No projects analyzed yet"
          description="Paste your first messy client email or WhatsApp message to see confirmed requirements, unclear asks, and missing decisions instantly."
          action={
            <Link to="/analysis" className="btn-primary">
              <span>Analyze First Request</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line-subtle bg-cloud-50 text-xs font-semibold text-ink-secondary">
            <th className="px-6 py-3.5">Project & Client</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Readiness</th>
            <th className="px-4 py-3.5">Breakdown</th>
            <th className="px-4 py-3.5">Deadline</th>
            <th className="px-4 py-3.5">Updated</th>
            <th className="px-6 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line-subtle">
          {projects.map((project) => {
            const st = STATUS_PILL[project.status] ?? {
              label: project.status,
              cls: 'pill-neutral',
            };
            return (
              <tr
                key={project.id}
                className="transition-colors hover:bg-cloud-50/80"
              >
                <td className="px-6 py-4">
                  <Link
                    to={`/brief/${project.id}`}
                    className="block text-sm font-bold text-ink-primary hover:underline"
                  >
                    {project.title}
                  </Link>
                  <div className="mt-0.5 text-xs text-ink-secondary">
                    {project.client_name || 'Client TBC'} ·{' '}
                    <span className="capitalize">
                      {project.source_channel.replace('_', ' ')}
                    </span>{' '}
                    · r{project.revision}
                  </div>
                </td>

                <td className="px-4 py-4">
                  <span className={st.cls}>{st.label}</span>
                </td>

                <td className="px-4 py-4">
                  <ReadinessBar score={project.readiness_score} size="sm" className="w-36" />
                </td>

                <td className="px-4 py-4">
                  <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                    <span className="pill-confirmed px-2.5 py-0.5">
                      {project.confirmed_count} OK
                    </span>
                    <span className="pill-unclear px-2.5 py-0.5">
                      {project.unclear_count} Unclear
                    </span>
                    {project.contradiction_count > 0 && (
                      <span className="pill-missing px-2.5 py-0.5">
                        {project.contradiction_count} Conflict
                      </span>
                    )}
                  </div>
                </td>

                <td className="px-4 py-4">
                  {isTbcValue(project.deadline) ? (
                    <TbcPill />
                  ) : (
                    <span className="text-sm font-medium text-ink-primary">
                      {project.deadline}
                    </span>
                  )}
                </td>

                <td className="px-4 py-4 text-xs text-ink-secondary">
                  {formatRelativeTime(project.updated_at)}
                </td>

                <td className="px-6 py-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <Link
                      to={`/analysis/${project.id}`}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      Quotes
                    </Link>
                    <Link
                      to={`/brief/${project.id}`}
                      className="btn-primary px-3 py-1.5 text-xs"
                    >
                      <FilePenLine className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Link>
                    <Link
                      to={`/exports/${project.id}`}
                      className="btn-secondary p-2"
                      title="Export A4 PDF"
                      aria-label={`Export ${project.title}`}
                    >
                      <FileDown className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDelete(project.id)}
                      disabled={deletingId === project.id}
                      className="rounded-full p-2 text-ink-muted transition-colors hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                      title="Delete project"
                      aria-label={`Delete ${project.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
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
