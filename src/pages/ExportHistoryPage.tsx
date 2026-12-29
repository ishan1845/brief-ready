import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FileCode2,
  FileDown,
  FileJson,
  Loader2,
  Printer,
  ArrowRight,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { HardwareCard } from '../components/hardware/HardwareCard';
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

  const handleDownloadMarkdown = () => {
    if (!project) return;
    const md = project.brief.final_summary_markdown || generateBriefMarkdown(project);
    const fileName = `${sanitizeFileName(project.title)}-r${project.revision}.md`;
    triggerBrowserDownload(md, fileName, 'text/markdown;charset=utf-8');
    notify(`Downloaded ${fileName}`, 'cyan');
  };

  const handleDownloadJson = () => {
    if (!project) return;
    const fileName = `${sanitizeFileName(project.title)}-r${project.revision}.json`;
    triggerBrowserDownload(JSON.stringify(project, null, 2), fileName, 'application/json');
    notify(`Downloaded ${fileName}`, 'cyan');
  };

  const handleExportPdf = () => {
    if (!project) return;
    void studio.exportPdf({ title: project.title, revision: project.revision });
  };

  return (
    <AppShell
      title={project ? `Export · ${project.title}` : 'Export & History'}
      subtitle="Generate client-ready PDF, Markdown & JSON artifacts with revision audit log"
      actions={
        project ? (
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="tactile-btn py-1.5 text-[10px]"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span>Markdown</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="tactile-btn py-1.5 text-[10px]"
            >
              <FileJson className="h-3.5 w-3.5" />
              <span>JSON</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="tactile-btn py-1.5 text-[10px]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              disabled={studio.isExportingPdf}
              onClick={handleExportPdf}
              className="tactile-btn-emerald py-1.5 text-[10px]"
            >
              {studio.isExportingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileDown className="h-3.5 w-3.5" />
              )}
              <span>Export PDF (API)</span>
            </button>
          </div>
        ) : undefined
      }
    >
      <div className="space-y-6">
        {studio.exportError ? (
          <ErrorBanner error={studio.exportError} title="FastAPI PDF Export Fault" />
        ) : null}

        {projectId && projectQuery.isLoading && (
          <div className="chassis-panel flex items-center justify-center gap-3 p-12 font-mono text-xs text-ink-muted">
            <Loader2 className="h-4 w-4 animate-spin text-[#c23b1c]" />
            <span>Rendering export preview sheet...</span>
          </div>
        )}

        {projectId && projectQuery.error && (
          <ErrorBanner
            error={projectQuery.error}
            title="Could Not Load Project For Export"
            onRetry={() => void projectQuery.refetch()}
          />
        )}

        {project ? (
          <PdfPreviewSheet project={project} />
        ) : !projectId ? (
          <EmptyState
            icon={FileDown}
            code="SELECT_EXPORT_TARGET"
            title="Choose a project from Dashboard or History to preview PDF"
            description="Open any analyzed project to inspect the print-ready evidence-backed sheet and export PDF, Markdown, or JSON."
            action={
              <Link to="/dashboard" className="tactile-btn-primary">
                <span>Browse Projects</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
        ) : null}

        <div className="no-print">
          <HardwareCard
            code="LOG-EXP"
            title="Export & Revision History"
            subtitle="Audit log retrieved from FastAPI /exports"
            bodyClassName="p-0"
          >
            {exportsQuery.error ? (
              <div className="p-4">
                <ErrorBanner
                  error={exportsQuery.error}
                  title="Could Not Fetch Export History"
                  onRetry={() => void exportsQuery.refetch()}
                />
              </div>
            ) : (
              <ProjectHistoryTable
                exportsList={exportsQuery.data ?? []}
                isLoading={exportsQuery.isLoading}
              />
            )}
          </HardwareCard>
        </div>
      </div>
    </AppShell>
  );
}
