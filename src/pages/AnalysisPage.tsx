import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, Plus, RefreshCw } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { WorkflowStepper } from '../components/layout/WorkflowStepper';
import { RequestInputCard } from '../components/analysis/RequestInputCard';
import { DemoInputPreset } from '../components/analysis/DemoPresetChips';
import { SummaryBentoRow } from '../components/analysis/SummaryBentoRow';
import { RiskRadarCard } from '../components/analysis/RiskRadarCard';
import { SourceQuoteMonitor } from '../components/analysis/SourceQuoteMonitor';
import { RequirementTabs } from '../components/analysis/RequirementTabs';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { useAnalysis } from '../hooks/useAnalysis';
import { useProjectDetail } from '../hooks/useProjects';
import { useWorkspace } from '../context/WorkspaceContext';
import { BriefReadyApiError } from '../services/api';
import { ProjectRecord, SourceSpan } from '../types/briefready';

export function AnalysisPage() {
  const { projectId } = useParams<{ projectId?: string }>();
  const navigate = useNavigate();
  const { setActiveProjectId } = useWorkspace();

  const projectQuery = useProjectDetail(projectId);
  const {
    analyze,
    isAnalyzing,
    analyzeError,
    resetAnalyzeError,
    reanalyze,
    isReanalyzing,
    reanalyzeError,
  } = useAnalysis();

  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [sourceChannel, setSourceChannel] =
    useState<ProjectRecord['source_channel']>('email');
  const [rawRequest, setRawRequest] = useState('');
  const [activeSpan, setActiveSpan] = useState<SourceSpan | null>(null);
  const [activeItemTitle, setActiveItemTitle] = useState<string | null>(null);

  const loadedProject = projectQuery.data;

  useEffect(() => {
    if (projectId) setActiveProjectId(projectId);
  }, [projectId, setActiveProjectId]);

  useEffect(() => {
    if (!loadedProject) return;
    setTitle(loadedProject.title);
    setClientName(loadedProject.client_name);
    setSourceChannel(loadedProject.source_channel);
    setRawRequest(loadedProject.raw_request);

    const first = loadedProject.brief.requirements.find((r) => r.source_span);
    if (first?.source_span) {
      setActiveSpan(first.source_span);
      setActiveItemTitle(first.title);
    } else {
      setActiveSpan(null);
      setActiveItemTitle(null);
    }
  }, [loadedProject?.id]);

  const handleSelectPreset = (preset: DemoInputPreset) => {
    resetAnalyzeError();
    setTitle(preset.title);
    setClientName(preset.clientName);
    setSourceChannel(preset.channel);
    setRawRequest(preset.rawText);
    setActiveSpan(null);
    setActiveItemTitle(null);
  };

  const handleClear = () => {
    resetAnalyzeError();
    setTitle('');
    setClientName('');
    setRawRequest('');
    setActiveSpan(null);
    setActiveItemTitle(null);
    if (projectId) {
      setActiveProjectId(null);
      navigate('/analysis', { replace: true });
    }
  };

  const handleSubmit = async () => {
    try {
      if (projectId && loadedProject) {
        const res = await reanalyze({
          projectId,
          rawRequest,
          title,
          clientName,
          sourceChannel,
        });
        const first = res.project.brief.requirements.find((r) => r.source_span);
        if (first?.source_span) {
          setActiveSpan(first.source_span);
          setActiveItemTitle(first.title);
        }
        if (res.project.id !== projectId) {
          navigate(`/analysis/${res.project.id}`, { replace: true });
        }
      } else {
        const res = await analyze({
          title: title.trim() || undefined,
          client_name: clientName.trim() || undefined,
          source_channel: sourceChannel,
          raw_request: rawRequest,
        });
        navigate(`/analysis/${res.project.id}`, { replace: true });
      }
    } catch {
      // Displayed cleanly by ErrorBanner
    }
  };

  const handleFocusSpan = (span: SourceSpan, itemTitle?: string) => {
    setActiveSpan(span);
    setActiveItemTitle(itemTitle ?? null);
  };

  const isStaleId404 =
    projectQuery.error instanceof BriefReadyApiError && projectQuery.error.status === 404;
  const activeError =
    analyzeError ||
    reanalyzeError ||
    (isStaleId404 && rawRequest.trim().length > 0 ? null : projectQuery.error);

  return (
    <AppShell
      title={loadedProject ? loadedProject.title : 'Analyze Request'}
      subtitle="Paste a messy client message to uncover facts, vague asks, and missing info."
      actions={
        loadedProject ? (
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleClear} className="btn-secondary">
              <Plus className="h-4 w-4" />
              <span>New Message</span>
            </button>
            <button
              type="button"
              disabled={isReanalyzing}
              onClick={() => void handleSubmit()}
              className="btn-primary"
            >
              {isReanalyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 text-sunshine" />
              )}
              <span>Re-analyze</span>
            </button>
          </div>
        ) : undefined
      }
    >
      <WorkflowStepper currentStep={1} projectId={loadedProject?.id ?? projectId} />

      <div className="space-y-5">
        {activeError && (
          <ErrorBanner
            error={activeError}
            title="Analysis could not run"
            onRetry={() => {
              if (rawRequest.trim().length >= 20) {
                void handleSubmit();
              } else if (projectId) {
                void projectQuery.refetch();
              }
            }}
          />
        )}

        <RequestInputCard
          title={title}
          clientName={clientName}
          sourceChannel={sourceChannel}
          rawRequest={rawRequest}
          isSubmitting={isAnalyzing || isReanalyzing}
          onChangeTitle={setTitle}
          onChangeClientName={setClientName}
          onChangeChannel={setSourceChannel}
          onChangeRawRequest={(val) => {
            if (analyzeError || reanalyzeError) resetAnalyzeError();
            setRawRequest(val);
          }}
          onSelectPreset={handleSelectPreset}
          onSubmit={() => void handleSubmit()}
          onClear={handleClear}
          submitLabel={loadedProject ? 'Re-run Analysis' : 'Analyze Client Request'}
        />

        {projectId && projectQuery.isLoading && (
          <div className="bento-card flex items-center justify-center gap-3 py-12 text-sm text-ink-secondary">
            <Loader2 className="h-5 w-5 animate-spin text-graphite-900" />
            <span>Loading saved analysis…</span>
          </div>
        )}

        {loadedProject && (
          <div className="space-y-5">
            {loadedProject.summary && (
              <SummaryBentoRow
                projectId={loadedProject.id}
                summary={loadedProject.summary}
              />
            )}

            <RiskRadarCard
              risks={loadedProject.brief.risks}
              onFocusSpan={(span) => handleFocusSpan(span, 'Risk flag')}
            />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <RequirementTabs
                  requirements={loadedProject.brief.requirements}
                  activeSpan={activeSpan}
                  onFocusSpan={handleFocusSpan}
                />
              </div>
              <div className="lg:col-span-5">
                <SourceQuoteMonitor
                  rawText={loadedProject.raw_request}
                  requirements={loadedProject.brief.requirements}
                  activeSpan={activeSpan}
                  activeItemTitle={activeItemTitle}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
