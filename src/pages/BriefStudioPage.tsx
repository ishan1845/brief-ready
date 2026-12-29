import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  FileDown,
  FolderSearch,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { SlidingCartridgeRack, CartridgeItem } from '../components/hardware/SlidingCartridgeRack';
import { ProjectOverviewForm } from '../components/brief/ProjectOverviewForm';
import { ConfirmedRequirementsList } from '../components/brief/ConfirmedRequirementsList';
import { PendingDecisionsPanel } from '../components/brief/PendingDecisionsPanel';
import { ScopeOfWorkBoard } from '../components/brief/ScopeOfWorkBoard';
import { DeliverablesChecklist } from '../components/brief/DeliverablesChecklist';
import { ClarificationCopilot } from '../components/brief/ClarificationCopilot';
import { WhatIfSimulatorDrawer } from '../components/brief/WhatIfSimulatorDrawer';
import { FinalBriefEditor } from '../components/brief/FinalBriefEditor';
import { ReadinessMeter } from '../components/common/ReadinessMeter';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { useProjectDetail, useProjectsList } from '../hooks/useProjects';
import { useBriefStudio } from '../hooks/useBriefStudio';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  ClarificationQuestion,
  DeliverableItem,
  ProjectOverviewFields,
  RequirementItem,
} from '../types/briefready';
import { computeReadinessBreakdown } from '../utils/readiness';

type StudioTab =
  | 'overview'
  | 'confirmed'
  | 'pending'
  | 'scope'
  | 'deliverables'
  | 'copilot'
  | 'final';

export function BriefStudioPage() {
  const { projectId } = useParams<{ projectId?: string }>();
  const { setActiveProjectId } = useWorkspace();
  const [activeTab, setActiveTab] = useState<StudioTab>('overview');
  const [simulatorOpen, setSimulatorOpen] = useState(false);

  const projectQuery = useProjectDetail(projectId);
  const projectsListQuery = useProjectsList();
  const studio = useBriefStudio(projectId);

  useEffect(() => {
    if (projectId) setActiveProjectId(projectId);
  }, [projectId, setActiveProjectId]);

  const project = projectQuery.data;

  // Empty selector if user clicked Brief Studio in sidebar with no project ID yet
  if (!projectId) {
    return (
      <AppShell title="Brief Studio" subtitle="Select an analyzed project to edit">
        <EmptyState
          icon={FolderSearch}
          code="SELECT_PROJECT"
          title="Select a project cartridge to load Brief Studio"
          description="Pick an analyzed project from your guest bay below, or analyze a new client request."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/analysis" className="tactile-btn-primary">
                <span>Analyze New Request</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/dashboard" className="tactile-btn">
                <span>Open Dashboard</span>
              </Link>
            </div>
          }
        />

        {projectsListQuery.data && projectsListQuery.data.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projectsListQuery.data.map((p) => (
              <Link
                key={p.id}
                to={`/brief/${p.id}`}
                className="chassis-panel flex flex-col justify-between p-4 transition-colors hover:border-signal-orange/60"
              >
                <div>
                  <div className="font-display text-sm font-semibold text-ink-primary">
                    {p.title}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-ink-muted">
                    {p.client_name} · r{p.revision}
                  </div>
                </div>
                <div className="mt-3">
                  <ReadinessMeter score={p.readiness_score} size="sm" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </AppShell>
    );
  }

  if (projectQuery.isLoading) {
    return (
      <AppShell title="Brief Studio" subtitle="Loading project cartridge...">
        <div className="chassis-panel flex items-center justify-center gap-3 p-14 font-mono text-xs text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin text-[#c23b1c]" />
          <span>Mounting project brief from FastAPI...</span>
        </div>
      </AppShell>
    );
  }

  if (projectQuery.error || !project) {
    return (
      <AppShell title="Brief Studio" subtitle="Load fault">
        <ErrorBanner
          error={projectQuery.error || new Error('Project not found')}
          title="Could Not Open Brief Studio"
          onRetry={() => void projectQuery.refetch()}
        />
      </AppShell>
    );
  }

  const breakdown = computeReadinessBreakdown(project.brief, project.readiness_score);
  const reqs = project.brief.requirements;
  const confirmedCount = reqs.filter((r) => r.category === 'confirmed').length;
  const pendingCount = reqs.filter(
    (r) => r.category === 'unclear' || r.category === 'contradiction'
  ).length;
  const outCount = reqs.filter((r) => r.category === 'out_of_scope').length;

  const cartridges: CartridgeItem[] = [
    {
      id: 'overview',
      slotCode: '01',
      label: 'Overview',
      badge: `${breakdown.tbcFieldsCount} TBC`,
      accent: breakdown.tbcFieldsCount > 0 ? 'amber' : 'emerald',
    },
    {
      id: 'confirmed',
      slotCode: '02',
      label: 'Confirmed',
      badge: confirmedCount,
      accent: 'emerald',
    },
    {
      id: 'pending',
      slotCode: '03',
      label: 'Pending Decisions',
      badge: pendingCount,
      accent: pendingCount > 0 ? 'amber' : 'emerald',
    },
    {
      id: 'scope',
      slotCode: '04',
      label: 'Scope Board',
      badge: `${outCount} OUT`,
      accent: 'cyan',
    },
    {
      id: 'deliverables',
      slotCode: '05',
      label: 'Deliverables',
      badge: project.brief.deliverables.length,
      accent: 'cyan',
    },
    {
      id: 'copilot',
      slotCode: '06',
      label: 'Clarification Copilot',
      badge: project.brief.clarification_questions.filter((q) => q.status !== 'answered').length,
      accent: 'cyan',
    },
    {
      id: 'final',
      slotCode: '07',
      label: 'Final Brief',
      accent: 'emerald',
    },
  ];

  const handleSaveOverview = async (overview: ProjectOverviewFields) => {
    await studio.updateBrief({ overview });
  };

  const handleDemoteToUnclear = (id: string) => {
    const next = reqs.map((r) =>
      r.id === id ? { ...r, category: 'unclear' as const, verified: false } : r
    );
    void studio.updateBrief({ requirements: next });
  };

  const handlePromoteToConfirmed = (id: string, resolutionNote: string) => {
    const next = reqs.map((r) =>
      r.id === id
        ? {
            ...r,
            category: 'confirmed' as const,
            verified: true,
            resolution_note: resolutionNote,
          }
        : r
    );
    void studio.updateBrief({ requirements: next });
  };

  const handleAddExclusion = (title: string, description: string) => {
    const newItem: RequirementItem = {
      id: `excl_${Date.now().toString(36)}`,
      category: 'out_of_scope',
      title,
      description,
      priority: 'medium',
      source_span: null,
      verified: true,
      is_manual: true,
    };
    void studio.updateBrief({ requirements: [...reqs, newItem] });
  };

  const handleRemoveExclusion = (id: string) => {
    void studio.updateBrief({ requirements: reqs.filter((r) => r.id !== id) });
  };

  const handleUpdateDeliverables = (deliverables: DeliverableItem[]) => {
    void studio.updateBrief({ deliverables });
  };

  const handleUpdateQuestion = (
    id: string,
    answer: string,
    status: ClarificationQuestion['status']
  ) => {
    const next = project.brief.clarification_questions.map((q) =>
      q.id === id ? { ...q, client_answer: answer || null, status } : q
    );
    void studio.updateBrief({ clarification_questions: next });
  };

  const handleAddQuestion = (question: string, reason: string) => {
    const next: ClarificationQuestion = {
      id: `q_${Date.now().toString(36)}`,
      question,
      reason,
      priority: 'medium',
      status: 'open',
      client_answer: null,
    };
    void studio.updateBrief({
      clarification_questions: [...project.brief.clarification_questions, next],
    });
  };

  const handleSaveMarkdown = async (markdown: string) => {
    await studio.updateBrief({ final_summary_markdown: markdown });
  };

  return (
    <AppShell
      title={project.brief.overview.project_name || project.title}
      subtitle={`Brief Studio · r${project.revision} · ${project.client_name || 'Client TBC'}`}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSimulatorOpen(true)}
            className="tactile-btn-amber py-1.5 text-[10px]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>What-If</span>
          </button>
          <Link to={`/exports/${project.id}`} className="tactile-btn-emerald py-1.5 text-[10px]">
            <FileDown className="h-3.5 w-3.5" />
            <span>Export PDF</span>
          </Link>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Top telemetry strip */}
        <div className="chassis-panel flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <div className="telemetry-label">Evidence Coverage</div>
              <div className="mt-1 font-mono text-base font-semibold text-[#c23b1c]">
                {breakdown.evidenceCoverage}%
              </div>
            </div>
            <div>
              <div className="telemetry-label">Confirmed Ratio</div>
              <div className="mt-1 font-mono text-base font-semibold text-[#15803d]">
                {breakdown.confirmedRatio}%
              </div>
            </div>
            <div>
              <div className="telemetry-label">TBC Fields</div>
              <div className="mt-1 font-mono text-base font-semibold text-[#b45309]">
                {breakdown.tbcFieldsCount}
              </div>
            </div>
            <div>
              <div className="telemetry-label">Contradictions</div>
              <div
                className={`mt-1 font-mono text-base font-semibold ${
                  breakdown.contradictionsCount > 0 ? 'text-[#b91c1c]' : 'text-ink-primary'
                }`}
              >
                {breakdown.contradictionsCount}
              </div>
            </div>
          </div>

          <ReadinessMeter score={breakdown.score} size="md" className="w-full lg:w-64" />
        </div>

        {studio.saveError ? (
          <ErrorBanner error={studio.saveError} title="Failed to Save Brief Update" />
        ) : null}

        <SlidingCartridgeRack
          items={cartridges}
          activeId={activeTab}
          onChange={(id) => setActiveTab(id as StudioTab)}
          layoutId="brief-studio-cartridge"
        />

        {activeTab === 'overview' && (
          <ProjectOverviewForm
            overview={project.brief.overview}
            isSaving={studio.isSaving}
            onSave={handleSaveOverview}
          />
        )}

        {activeTab === 'confirmed' && (
          <ConfirmedRequirementsList
            requirements={reqs}
            onDemoteToUnclear={handleDemoteToUnclear}
          />
        )}

        {activeTab === 'pending' && (
          <PendingDecisionsPanel
            requirements={reqs}
            questions={project.brief.clarification_questions}
            onPromoteToConfirmed={handlePromoteToConfirmed}
            onUpdateQuestionAnswer={handleUpdateQuestion}
            onAddQuestion={handleAddQuestion}
          />
        )}

        {activeTab === 'scope' && (
          <ScopeOfWorkBoard
            requirements={reqs}
            onAddExclusion={handleAddExclusion}
            onRemoveExclusion={handleRemoveExclusion}
          />
        )}

        {activeTab === 'deliverables' && (
          <DeliverablesChecklist
            deliverables={project.brief.deliverables}
            onChange={handleUpdateDeliverables}
          />
        )}

        {activeTab === 'copilot' && (
          <ClarificationCopilot
            clientName={project.brief.overview.client_name}
            questions={project.brief.clarification_questions}
            isDrafting={studio.isDrafting}
            draftData={studio.draftData}
            draftError={studio.draftError}
            onGenerateDraft={studio.generateDraft}
          />
        )}

        {activeTab === 'final' && (
          <FinalBriefEditor
            project={project}
            isSaving={studio.isSaving}
            onSaveMarkdown={handleSaveMarkdown}
          />
        )}
      </div>

      <WhatIfSimulatorDrawer
        open={simulatorOpen}
        onClose={() => setSimulatorOpen(false)}
        currentReadiness={breakdown.score}
        isSimulating={studio.isSimulating}
        simulationData={studio.simulationData}
        simulationError={studio.simulationError}
        onSimulate={studio.runSimulation}
      />
    </AppShell>
  );
}
