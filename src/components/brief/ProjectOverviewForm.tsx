import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Save } from 'lucide-react';
import { ProjectOverviewFields, TBC_SENTINEL } from '../../types/briefready';
import { HardwareCard } from '../hardware/HardwareCard';
import { TbcBadge } from '../common/TbcBadge';
import { isTbcValue, normalizeTbcField } from '../../utils/readiness';

const overviewSchema = z.object({
  project_name: z.string().min(2, 'Project name must be at least 2 characters'),
  client_name: z.string(),
  objective: z.string(),
  target_audience: z.string(),
  deadline: z.string(),
  budget: z.string(),
  page_count: z.string(),
  content_owner: z.string(),
  definition_of_done: z.string(),
  technical_stack: z.string(),
});

type OverviewFormValues = z.infer<typeof overviewSchema>;

interface ProjectOverviewFormProps {
  overview: ProjectOverviewFields;
  isSaving: boolean;
  onSave: (updated: ProjectOverviewFields) => Promise<void>;
}

const TBC_FIELDS: Array<{
  key: keyof OverviewFormValues;
  label: string;
  placeholder: string;
  multiline?: boolean;
}> = [
  { key: 'deadline', label: 'Deadline', placeholder: 'e.g. 2027-02-15 or To be confirmed' },
  { key: 'budget', label: 'Budget', placeholder: 'e.g. $12,000 fixed or To be confirmed' },
  { key: 'page_count', label: 'Page Count', placeholder: 'e.g. 6 core pages or To be confirmed' },
  {
    key: 'content_owner',
    label: 'Content Owner',
    placeholder: 'Who supplies final copy/assets?',
  },
  {
    key: 'technical_stack',
    label: 'Technical Stack',
    placeholder: 'e.g. Next.js + FastAPI or To be confirmed',
  },
  {
    key: 'definition_of_done',
    label: 'Definition of Done',
    placeholder: 'Acceptance criteria for sign-off',
    multiline: true,
  },
];

export function ProjectOverviewForm({
  overview,
  isSaving,
  onSave,
}: ProjectOverviewFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<OverviewFormValues>({
    resolver: zodResolver(overviewSchema),
    defaultValues: {
      project_name: overview.project_name || '',
      client_name: normalizeTbcField(overview.client_name),
      objective: normalizeTbcField(overview.objective),
      target_audience: normalizeTbcField(overview.target_audience),
      deadline: normalizeTbcField(overview.deadline),
      budget: normalizeTbcField(overview.budget),
      page_count: normalizeTbcField(overview.page_count),
      content_owner: normalizeTbcField(overview.content_owner),
      definition_of_done: normalizeTbcField(overview.definition_of_done),
      technical_stack: normalizeTbcField(overview.technical_stack),
    },
  });

  useEffect(() => {
    reset({
      project_name: overview.project_name || '',
      client_name: normalizeTbcField(overview.client_name),
      objective: normalizeTbcField(overview.objective),
      target_audience: normalizeTbcField(overview.target_audience),
      deadline: normalizeTbcField(overview.deadline),
      budget: normalizeTbcField(overview.budget),
      page_count: normalizeTbcField(overview.page_count),
      content_owner: normalizeTbcField(overview.content_owner),
      definition_of_done: normalizeTbcField(overview.definition_of_done),
      technical_stack: normalizeTbcField(overview.technical_stack),
    });
  }, [overview, reset]);

  const values = watch();

  const onSubmit = async (data: OverviewFormValues) => {
    const normalized: ProjectOverviewFields = {
      project_name: data.project_name.trim(),
      client_name: normalizeTbcField(data.client_name),
      objective: normalizeTbcField(data.objective),
      target_audience: normalizeTbcField(data.target_audience),
      deadline: normalizeTbcField(data.deadline),
      budget: normalizeTbcField(data.budget),
      page_count: normalizeTbcField(data.page_count),
      content_owner: normalizeTbcField(data.content_owner),
      definition_of_done: normalizeTbcField(data.definition_of_done),
      technical_stack: normalizeTbcField(data.technical_stack),
    };
    await onSave(normalized);
  };

  return (
    <HardwareCard
      code="OVW-01"
      title="Project Overview & Commercial Parameters"
      subtitle={`Empty or unresolved fields automatically lock to "${TBC_SENTINEL}".`}
      accent="cyan"
      headerRight={
        isDirty ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#b45309]">
            ● Unsaved Changes
          </span>
        ) : undefined
      }
    >
      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="ov-name" className="telemetry-label mb-1 block">
              Project Name *
            </label>
            <input
              id="ov-name"
              type="text"
              {...register('project_name')}
              className="hardware-input"
            />
            {errors.project_name && (
              <p className="mt-1 font-mono text-[10px] text-[#b91c1c]">
                {errors.project_name.message}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label htmlFor="ov-client" className="telemetry-label">
                Client Name
              </label>
              {isTbcValue(values.client_name) && <TbcBadge />}
            </div>
            <input
              id="ov-client"
              type="text"
              {...register('client_name')}
              className="hardware-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label htmlFor="ov-objective" className="telemetry-label">
                Project Objective
              </label>
              {isTbcValue(values.objective) && <TbcBadge />}
            </div>
            <textarea
              id="ov-objective"
              rows={3}
              {...register('objective')}
              className="hardware-input resize-y"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label htmlFor="ov-audience" className="telemetry-label">
                Target Audience
              </label>
              {isTbcValue(values.target_audience) && <TbcBadge />}
            </div>
            <textarea
              id="ov-audience"
              rows={3}
              {...register('target_audience')}
              className="hardware-input resize-y"
            />
          </div>
        </div>

        <div className="border-t border-chassis-700/80 pt-4">
          <div className="telemetry-label mb-3">
            Critical Unknowns Watchlist (Epistemic Guardrail Fields)
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {TBC_FIELDS.map((field) => {
              const currentVal = values[field.key];
              const isUnknown = isTbcValue(currentVal);
              return (
                <div
                  key={field.key}
                  className={field.multiline ? 'md:col-span-2' : ''}
                >
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor={`ov-${field.key}`} className="telemetry-label">
                      {field.label}
                    </label>
                    <div className="flex items-center gap-2">
                      {isUnknown ? (
                        <TbcBadge />
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setValue(field.key, TBC_SENTINEL, { shouldDirty: true })
                          }
                          className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-dim transition-colors hover:text-[#b45309]"
                        >
                          Reset to TBC
                        </button>
                      )}
                    </div>
                  </div>
                  {field.multiline ? (
                    <textarea
                      id={`ov-${field.key}`}
                      rows={2}
                      placeholder={field.placeholder}
                      {...register(field.key)}
                      className="hardware-input resize-y"
                    />
                  ) : (
                    <input
                      id={`ov-${field.key}`}
                      type="text"
                      placeholder={field.placeholder}
                      {...register(field.key)}
                      className="hardware-input"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end border-t border-chassis-700/80 pt-3">
          <button
            type="submit"
            disabled={isSaving}
            className="tactile-btn-primary px-5 py-2"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>Save Overview</span>
              </>
            )}
          </button>
        </div>
      </form>
    </HardwareCard>
  );
}
