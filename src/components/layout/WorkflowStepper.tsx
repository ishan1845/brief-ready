import { Link } from 'react-router-dom';
import { Check, FileDown, FilePenLine, MessageSquareText } from 'lucide-react';

interface WorkflowStepperProps {
  currentStep: 1 | 2 | 3;
  projectId?: string | null;
}

export function WorkflowStepper({ currentStep, projectId }: WorkflowStepperProps) {
  const steps = [
    {
      num: 1 as const,
      label: 'Paste Request',
      hint: 'Raw email or chat',
      icon: MessageSquareText,
      to: projectId ? `/analysis/${projectId}` : '/analysis',
      unlocked: true,
    },
    {
      num: 2 as const,
      label: 'Review & Clarify',
      hint: 'Check quotes & gaps',
      icon: FilePenLine,
      to: projectId ? `/brief/${projectId}` : '/brief',
      unlocked: Boolean(projectId) || currentStep >= 2,
    },
    {
      num: 3 as const,
      label: 'Edit & Export Brief',
      hint: 'Download A4 PDF',
      icon: FileDown,
      to: projectId ? `/exports/${projectId}` : '/exports',
      unlocked: Boolean(projectId) || currentStep >= 3,
    },
  ];

  return (
    <nav
      aria-label="BriefReady workflow steps"
      className="no-print mb-5 rounded-[24px] border border-line-subtle bg-white p-2 shadow-bento"
    >
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {steps.map((step) => {
          const Icon = step.icon;
          const isCurrent = step.num === currentStep;
          const isDone = step.num < currentStep;

          const inner = (
            <div
              className={`flex items-center gap-3 rounded-full px-4 py-2.5 transition-all ${
                isCurrent
                  ? 'bg-graphite-900 text-white shadow-pill'
                  : isDone
                    ? 'bg-sunshine-soft text-graphite-900 hover:bg-sunshine/40'
                    : step.unlocked
                      ? 'bg-cloud-50 text-ink-secondary hover:bg-cloud-200 hover:text-ink-primary'
                      : 'bg-cloud-50 text-ink-muted opacity-65'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                  isCurrent
                    ? 'bg-sunshine text-graphite-900'
                    : isDone
                      ? 'bg-[#15803D] text-white'
                      : 'bg-white text-ink-secondary shadow-pill'
                }`}
              >
                {isDone ? <Check className="h-4 w-4" /> : step.num}
              </span>
              <div className="min-w-0 leading-tight">
                <div className="flex items-center gap-1.5 text-sm font-semibold">
                  <span className="truncate">{step.label}</span>
                  <Icon className="hidden h-3.5 w-3.5 shrink-0 opacity-70 sm:inline" />
                </div>
                <div
                  className={`truncate text-xs ${
                    isCurrent ? 'text-white/65' : 'text-ink-secondary'
                  }`}
                >
                  {step.hint}
                </div>
              </div>
            </div>
          );

          return (
            <li key={step.num}>
              {step.unlocked ? <Link to={step.to}>{inner}</Link> : <div>{inner}</div>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
