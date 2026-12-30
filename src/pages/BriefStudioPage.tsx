import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  FileDown,
  FolderSearch,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { WorkflowStepper } from '../components/layout/WorkflowStepper';
import { ProjectOverviewCard } from '../components/brief/ProjectOverviewCard';
import { ConfirmedRequirementsCard } from '../components/brief/ConfirmedRequirementsCard';
import { PendingDecisionsCard } from '../components/brief/PendingDecisionsCard';
import { ScopeOfWorkBento } from '../components/brief/ScopeOfWorkBento';
import { DeliverablesChecklistCard } from '../components/brief/DeliverablesChecklistCard';
import { ClarificationCopilotCard } from '../components/brief/ClarificationCopilotCard';
import { WhatIfSimulatorDrawer } from '../components/brief/WhatIfSimulatorDrawer';
import { FinalBriefEditorCard } from '../components/brief/FinalBriefEditorCard';
import { ReadinessBar } from '../components/common/ReadinessBar';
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
  const [simOpen, setSimOpen] = useState(false);

  const projectQuery = useProjectDetail(projectId);
  const projectsList = useProjectsList();
  const studio = useBriefStudio(projectId);

  useEffect(() => {
    if (projectId) setActiveProjectId(projectId);
  }, [projectId, setActiveProjectId]);

  if (!projectId) {
    return (
      <AppShell
        title="Brief Studio"
        subtitle="Pick a project to edit, confirm open items, or draft a client email."
      >
        <WorkflowStepper currentStep={2} />
        <EmptyState
          icon={FolderSearch}
          title="Choose a project to open"
          description="Pick one of your analyzed projects below, or analyze a new client message."
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Link to="/analysis" className="btn-primary">
                <span>Analyze New Request</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/dashboard" className="btn-secondary">
                Open Dashboard
              </Link>
            </div>
          }
        />

        {projectsList.data && projectsList.data.length > 0 && (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projectsList.data.map((p) => (
              <Link
                key={p.id}
                to={`/brief/${p.id}`}
                className="bento-card flex flex-col justify-between transition-shadow hover:shadow-bento-hover"
              >
                <div>
                  <h3 className="text-base font-bold text-ink-primary">{p.title}</h3>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {p.client_name} · r{p.revision}
                  </p>
                </div>
                <div className="mt-4">
                  <ReadinessBar score={p.readiness_score} size="sm" />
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
      <AppShell title="Brief Studio" subtitle="Loading your project…">
        <div className="bento-card flex items-center justify-center gap-3 py-16 text-sm text-ink-secondary">
          <Loader2 className="h-5 w-5 animate-spin text-graphite-900" />
          <span>Opening Brief Studio…</span>
        </div>
      </AppShell>
    );
  }

  const project = projectQuery.data;
  if (projectQuery.error || !project) {
    return (
      <AppShell title="Brief Studio" subtitle="Project unavailable">
        <ErrorBanner
          error={projectQuery.error || new Error('Project not found')}
          title="Could not open this project"
          onRetry={() => void projectQuery.refetch()}
        />
      </AppShell>
    );
  }

  const breakdown = computeReadinessBreakdown(project.brief, project.readiness_score);
  const reqs = project.brief.requirements;
  const tabs: Array<{ id: StudioTab; label: string; badge?: number | string }> = [
    { id: 'overview', label: 'Overview', badge: `${breakdown.tbcFieldsCount} TBC` },
    { id: 'confirmed', label: 'Confirmed', badge: reqs.filter((r) => r.category === 'confirmed').length },
    {
      id: 'pending',
      label: 'To Clarify',
      badge: reqs.filter((r) => r.category === 'unclear' || r.category === 'contradiction').length,
    },
    { id: 'scope', label: 'Scope Board' },
    { id: 'deliverables', label: 'Deliverables', badge: project.brief.deliverables.length },
    {
      id: 'copilot',
      label: 'Email Copilot',
      badge: project.brief.clarification_questions.filter((q) => q.status !== 'answered').length,
    },
    { id: 'final', label: 'Final Brief' },
  ];

  const handleSaveOverview = async (overview: ProjectOverviewFields) => {
    await studio.updateBrief({ overview });
  };

  return (
    <AppShell
      title={project.brief.overview.project_name || project.title}
      subtitle={`Revision r${project.revision} · ${project.client_name || 'Client TBC'}`}
      actions={
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setSimOpen(true)} className="btn-secondary">
            <SlidersHorizontal className="h-4 w-4" />
            <span>What-If</span>
          </button>
          <Link to={`/exports/${project.id}`} className="btn-sunshine">
            <FileDown className="h-4 w-4" />
            <span>Export PDF</span>
          </Link>
        </div>
      }
    >
      <WorkflowStepper currentStep={2} projectId={project.id} />

      <div className="space-y-5">
        {/* Dark Spotlight Readiness Strip */}
        <div className="bento-card-dark flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
            <div>
              <div className="text-xs text-white/60">Quote Coverage</div>
              <div className="mt-1 text-2xl font-extrabold text-white tabular-nums">
                {breakdown.evidenceCoverage}%
              </div>
            </div>
            <div>
              <div className="text-xs text-white/60">Confirmed Ratio</div>
              <div className="mt-1 text-2xl font-extrabold text-[#86EFAC] tabular-nums">
                {breakdown.confirmedRatio}%
              </div>
            </div>
            <div>
              <div className="text-xs text-white/60">TBC Fields</div>
              <div className="mt-1 text-2xl font-extrabold text-sunshine tabular-nums">
                {breakdown.tbcFieldsCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-white/60">Conflicts</div>
              <div
                className={`mt-1 text-2xl font-extrabold tabular-nums ${
                  breakdown.contradictionsCount > 0 ? 'text-[#FCA5A5]' : 'text-white'
                }`}
              >
                {breakdown.contradictionsCount}
              </div>
            </div>
          </div>

          <ReadinessBar score={breakdown.score} tone="dark" size="lg" className="w-full lg:w-72" />
        </div>

        {studio.saveError ? (
          <ErrorBanner error={studio.saveError} title="Could not save brief changes" />
        ) : null}

        {/* Pill Tab Switcher */}
        <div className="overflow-x-auto rounded-[24px] border border-line-subtle bg-white p-2 shadow-bento">
          <div className="flex min-w-max items-center gap-1.5" role="tablist">
            {tabs.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-ink-secondary hover:bg-cloud-100 hover:text-ink-primary'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="studio-pill-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-graphite-900"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                          isActive
                            ? 'bg-sunshine text-graphite-900'
                            : 'bg-cloud-200 text-ink-secondary'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === 'overview' && (
          <ProjectOverviewCard
            overview={project.brief.overview}
            isSaving={studio.isSaving}
            onSave={handleSaveOverview}
          />
        )}

        {activeTab === 'confirmed' && (
          <ConfirmedRequirementsCard
            requirements={reqs}
            onDemoteToUnclear={(id) =>
              void studio.updateBrief({
                requirements: reqs.map((r) =>
                  r.id === id ? { ...r, category: 'unclear' as const, verified: false } : r
                ),
              })
            }
          />
        )}

        {activeTab === 'pending' && (
          <PendingDecisionsCard
            requirements={reqs}
            questions={project.brief.clarification_questions}
            onPromoteToConfirmed={(id, note) =>
              void studio.updateBrief({
                requirements: reqs.map((r) =>
                  r.id === id
                    ? {
                        ...r,
                        category: 'confirmed' as const,
                        verified: true,
                        resolution_note: note,
                      }
                    : r
                ),
              })
            }
            onUpdateQuestionAnswer={(id, answer, status: ClarificationQuestion['status']) =>
              void studio.updateBrief({
                clarification_questions: project.brief.clarification_questions.map((q) =>
                  q.id === id ? { ...q, client_answer: answer || null, status } : q
                ),
              })
            }
            onAddQuestion={(question, reason) =>
              void studio.updateBrief({
                clarification_questions: [
                  ...project.brief.clarification_questions,
                  {
                    id: `q_${Date.now().toString(36)}`,
                    question,
                    reason,
                    priority: 'medium',
                    status: 'open',
                    client_answer: null,
                  },
                ],
              })
            }
          />
        )}

        {activeTab === 'scope' && (
          <ScopeOfWorkBento
            requirements={reqs}
            onAddExclusion={(title, description) => {
              const item: RequirementItem = {
                id: `excl_${Date.now().toString(36)}`,
                category: 'out_of_scope',
                title,
                description,
                priority: 'medium',
                source_span: null,
                verified: true,
                is_manual: true,
              };
              void studio.updateBrief({ requirements: [...reqs, item] });
            }}
            onRemoveExclusion={(id) =>
              void studio.updateBrief({ requirements: reqs.filter((r) => r.id !== id) })
            }
          />
        )}

        {activeTab === 'deliverables' && (
          <DeliverablesChecklistCard
            deliverables={project.brief.deliverables}
            onChange={(deliverables: DeliverableItem[]) =>
              void studio.updateBrief({ deliverables })
            }
          />
        )}

        {activeTab === 'copilot' && (
          <ClarificationCopilotCard
            clientName={project.brief.overview.client_name}
            questions={project.brief.clarification_questions}
            isDrafting={studio.isDrafting}
            draftData={studio.draftData}
            draftError={studio.draftError}
            onGenerateDraft={studio.generateDraft}
          />
        )}

        {activeTab === 'final' && (
          <FinalBriefEditorCard
            project={project}
            isSaving={studio.isSaving}
            onSaveMarkdown={async (markdown) => {
              await studio.updateBrief({ final_summary_markdown: markdown });
            }}
          />
        )}
      </div>

      <WhatIfSimulatorDrawer
        open={simOpen}
        onClose={() => setSimOpen(false)}
        currentReadiness={breakdown.score}
        isSimulating={studio.isSimulating}
        simulationData={studio.simulationData}
        simulationError={studio.simulationError}
        onSimulate={studio.runSimulation}
      />
    </AppShell>
  );
}
