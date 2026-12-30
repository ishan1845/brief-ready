import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  FileCode2,
  FileDown,
  FileJson,
  Loader2,
  Printer,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { WorkflowStepper } from '../components/layout/WorkflowStepper';
import { PdfPreviewSheet } from '../components/export/PdfPreviewSheet';
import { ProjectHistoryTable } from '../components/export/ProjectHistoryTable';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { useExportsList, useProjectDetail } from '../hooks/useProjects';
import { useBriefStudio } from '../hooks/useBriefStudio';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  generateBriefMarkdown,
  sanitizeFileName,
  triggerBrowserDownload,
} from '../utils/formatExport';

export function ExportHistoryPage() {
  const { projectId } = useParams<{ projectId?: string }>();
  const { setActiveProjectId, notify } = useWorkspace();

  const projectQuery = useProjectDetail(projectId);
  const exportsQuery = useExportsList();
  const studio = useBriefStudio(projectId);

  useEffect(() => {
    if (projectId) setActiveProjectId(projectId);
  }, [projectId, setActiveProjectId]);

  const project = projectQuery.data;

  const handleMarkdown = () => {
    if (!project) return;
    const md = project.brief.final_summary_markdown || generateBriefMarkdown(project);
    const name = `${sanitizeFileName(project.title)}-r${project.revision}.md`;
    triggerBrowserDownload(md, name, 'text/markdown;charset=utf-8');
    notify(`Downloaded ${name}`, 'emerald');
  };

  const handleJson = () => {
    if (!project) return;
    const name = `${sanitizeFileName(project.title)}-r${project.revision}.json`;
    triggerBrowserDownload(JSON.stringify(project, null, 2), name, 'application/json');
    notify(`Downloaded ${name}`, 'emerald');
  };

  return (
    <AppShell
      title={project ? `Export · ${project.title}` : 'Export & History'}
      subtitle="Preview, download your branded A4 PDF brief, and track past exports."
      actions={
        project ? (
          <div className="no-print flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleMarkdown} className="btn-secondary px-3.5 py-2 text-xs">
              <FileCode2 className="h-3.5 w-3.5" />
              <span>Markdown</span>
            </button>
            <button type="button" onClick={handleJson} className="btn-secondary px-3.5 py-2 text-xs">
              <FileJson className="h-3.5 w-3.5" />
              <span>JSON</span>
            </button>
            <button type="button" onClick={() => window.print()} className="btn-secondary px-3.5 py-2 text-xs">
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              disabled={studio.isExportingPdf}
              onClick={() =>
                void studio.exportPdf({ title: project.title, revision: project.revision })
              }
              className="btn-sunshine px-4 py-2 text-xs"
            >
              {studio.isExportingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileDown className="h-3.5 w-3.5" />
              )}
              <span>Export A4 PDF</span>
            </button>
          </div>
        ) : undefined
      }
    >
      <WorkflowStepper currentStep={3} projectId={project?.id ?? projectId} />

      <div className="space-y-6">
        {studio.exportError ? (
          <ErrorBanner error={studio.exportError} title="PDF export failed" />
        ) : null}

        {projectId && projectQuery.isLoading && (
          <div className="bento-card flex items-center justify-center gap-3 py-14 text-sm text-ink-secondary">
            <Loader2 className="h-5 w-5 animate-spin text-graphite-900" />
            <span>Building PDF preview…</span>
          </div>
        )}

        {projectId && projectQuery.error && (
          <ErrorBanner
            error={projectQuery.error}
            title="Could not load project"
            onRetry={() => void projectQuery.refetch()}
          />
        )}

        {project ? (
          <PdfPreviewSheet project={project} />
        ) : !projectId ? (
          <EmptyState
            icon={FileDown}
            title="Pick a project to preview its PDF"
            description="Open any analyzed project from your Dashboard to review and export its final client brief."
            action={
              <Link to="/dashboard" className="btn-primary">
                <span>Browse Projects</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
        ) : null}

        <section className="no-print overflow-hidden rounded-[24px] border border-line-subtle bg-white shadow-bento">
          <div className="border-b border-line-subtle px-6 py-4">
            <h2 className="text-lg font-bold text-ink-primary">Export History</h2>
            <p className="text-xs text-ink-secondary">
              Every PDF you generate is logged here with its version and readiness score.
            </p>
          </div>

          {exportsQuery.error ? (
            <div className="p-5">
              <ErrorBanner
                error={exportsQuery.error}
                title="Could not load export history"
                onRetry={() => void exportsQuery.refetch()}
              />
            </div>
          ) : (
            <ProjectHistoryTable
              exportsList={exportsQuery.data ?? []}
              isLoading={exportsQuery.isLoading}
            />
          )}
        </section>
      </div>
    </AppShell>
  );
}
