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
      <div className="space-y-3 p-5">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="h-14 animate-pulse rounded-[14px] bg-cloud-100" />
        ))}
      </div>
    );
  }

  if (exportsList.length === 0) {
    return (
      <div className="p-5">
        <EmptyState
          icon={FileClock}
          title="No exports yet"
          description="Click Export PDF above on any project to build a clean client-ready brief and track its version here."
        />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line-subtle bg-cloud-50 text-xs font-semibold text-ink-secondary">
            <th className="px-6 py-3.5">File & Project</th>
            <th className="px-4 py-3.5">Format</th>
            <th className="px-4 py-3.5">Version</th>
            <th className="px-4 py-3.5">Readiness</th>
            <th className="px-4 py-3.5">Exported</th>
            <th className="px-6 py-3.5 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line-subtle">
          {exportsList.map((rec) => (
            <tr key={rec.id} className="hover:bg-cloud-50/80">
              <td className="px-6 py-3.5">
                <div className="text-sm font-bold text-ink-primary">{rec.file_name}</div>
                <Link
                  to={`/brief/${rec.project_id}`}
                  className="text-xs text-ink-secondary hover:underline"
                >
                  {rec.project_title}
                </Link>
              </td>
              <td className="px-4 py-3.5">
                <span className="pill-neutral uppercase">{rec.format}</span>
              </td>
              <td className="px-4 py-3.5 text-sm font-medium text-ink-secondary tabular-nums">
                r{rec.revision}
              </td>
              <td className="px-4 py-3.5">
                <span className="pill-confirmed tabular-nums">{rec.readiness_score}%</span>
              </td>
              <td className="px-4 py-3.5 text-xs text-ink-secondary">
                {formatTimestamp(rec.exported_at)}
              </td>
              <td className="px-6 py-3.5 text-right">
                {rec.download_url ? (
                  <a
                    href={rec.download_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </a>
                ) : (
                  <Link
                    to={`/exports/${rec.project_id}`}
                    className="btn-secondary px-3 py-1.5 text-xs"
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
