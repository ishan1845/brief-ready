import { Link } from 'react-router-dom';
import { Download, FileClock } from 'lucide-react';
import { ExportRecord } from '../../types/briefready';
import { EmptyState } from '../common/EmptyState';
import { formatTimestamp } from '../../utils/readiness';

interface ProjectHistoryTableProps {
  exportsList: ExportRecord[];
  isLoading: boolean;
}

export function ProjectHistoryTable({
  exportsList,
  isLoading,
}: ProjectHistoryTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="h-12 animate-pulse rounded-[3px] bg-chassis-900" />
        ))}
      </div>
    );
  }

  if (exportsList.length === 0) {
    return (
      <div className="p-4">
        <EmptyState
          icon={FileClock}
          code="NO_EXPORT_LOGS"
          title="No exports recorded yet"
          description="Generate a PDF, Markdown, or JSON export from any analyzed project to create an auditable revision entry here."
        />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] border-collapse text-left">
        <thead>
          <tr className="border-b border-chassis-700 bg-chassis-850">
            <th className="telemetry-label px-4 py-3">File / Project</th>
            <th className="telemetry-label px-4 py-3">Format</th>
            <th className="telemetry-label px-4 py-3">Revision</th>
            <th className="telemetry-label px-4 py-3">Readiness</th>
            <th className="telemetry-label px-4 py-3">Exported At</th>
            <th className="telemetry-label px-4 py-3 text-right">Link</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-chassis-700/70">
          {exportsList.map((rec) => (
            <tr key={rec.id} className="hover:bg-white/80">
              <td className="px-4 py-3">
                <div className="font-mono text-xs text-ink-primary">{rec.file_name}</div>
                <Link
                  to={`/brief/${rec.project_id}`}
                  className="text-[11px] text-ink-muted hover:text-[#c23b1c]"
                >
                  {rec.project_title}
                </Link>
              </td>
              <td className="px-4 py-3">
                <span className="rounded-[2px] border border-chassis-600 bg-white px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#c23b1c]">
                  {rec.format}
                </span>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-ink-secondary">
                r{rec.revision}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-[#15803d]">
                {rec.readiness_score}%
              </td>
              <td className="px-4 py-3 font-mono text-[11px] text-ink-muted">
                {formatTimestamp(rec.exported_at)}
              </td>
              <td className="px-4 py-3 text-right">
                {rec.download_url ? (
                  <a
                    href={rec.download_url}
                    target="_blank"
                    rel="noreferrer"
                    className="tactile-btn inline-flex py-1 px-2.5 text-[10px]"
                  >
                    <Download className="h-3 w-3" />
                    <span>Fetch</span>
                  </a>
                ) : (
                  <Link
                    to={`/exports/${rec.project_id}`}
                    className="tactile-btn inline-flex py-1 px-2.5 text-[10px]"
                  >
                    Open
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
