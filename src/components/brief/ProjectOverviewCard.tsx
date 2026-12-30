import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Save } from 'lucide-react';
import { ProjectOverviewFields, TBC_SENTINEL } from '../../types/briefready';
import { TbcPill } from '../common/TbcPill';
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

type FormValues = z.infer<typeof overviewSchema>;

interface ProjectOverviewCardProps {
  overview: ProjectOverviewFields;
  isSaving: boolean;
  onSave: (updated: ProjectOverviewFields) => Promise<void>;
}

const KEY_FIELDS: Array<{
  key: keyof FormValues;
  label: string;
  placeholder: string;
  multiline?: boolean;
}> = [
  { key: 'deadline', label: 'Deadline', placeholder: 'e.g. Feb 15, 2027' },
  { key: 'budget', label: 'Budget', placeholder: 'e.g. $8,000 fixed' },
  { key: 'page_count', label: 'Page Count / Size', placeholder: 'e.g. 5 pages' },
  { key: 'content_owner', label: 'Content Owner', placeholder: 'Who sends final copy & images?' },
  { key: 'technical_stack', label: 'Tech / Integrations', placeholder: 'e.g. Stripe, HubSpot' },
  {
    key: 'definition_of_done',
    label: 'Definition of Done',
    placeholder: 'What makes Phase 1 officially complete?',
    multiline: true,
  },
];

export function ProjectOverviewCard({
  overview,
  isSaving,
  onSave,
}: ProjectOverviewCardProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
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

  const onSubmit = async (data: FormValues) => {
    await onSave({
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
    });
  };

  return (
    <section className="bento-card">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink-primary">Project Overview</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Any field left empty automatically displays as “{TBC_SENTINEL}” so nothing gets assumed.
          </p>
        </div>
        {isDirty && <span className="pill-unclear">Unsaved changes</span>}
      </div>

      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="ov-name" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
              Project Name *
            </label>
            <input id="ov-name" type="text" {...register('project_name')} className="bento-input" />
            {errors.project_name && (
              <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                {errors.project_name.message}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="ov-client" className="text-xs font-semibold text-ink-secondary">
                Client / Organization
              </label>
              {isTbcValue(values.client_name) && <TbcPill />}
            </div>
            <input id="ov-client" type="text" {...register('client_name')} className="bento-input" />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="ov-objective" className="text-xs font-semibold text-ink-secondary">
                Main Goal / Objective
              </label>
              {isTbcValue(values.objective) && <TbcPill />}
            </div>
            <textarea id="ov-objective" rows={3} {...register('objective')} className="bento-input resize-y" />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="ov-audience" className="text-xs font-semibold text-ink-secondary">
                Target Audience
              </label>
              {isTbcValue(values.target_audience) && <TbcPill />}
            </div>
            <textarea id="ov-audience" rows={3} {...register('target_audience')} className="bento-input resize-y" />
          </div>
        </div>

        <div className="rounded-[20px] border border-line-subtle bg-cloud-50 p-4 sm:p-5">
          <div className="mb-3.5 text-xs font-bold uppercase tracking-wide text-ink-secondary">
            Key Decisions (Missing = To be confirmed)
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {KEY_FIELDS.map((field) => {
              const unknown = isTbcValue(values[field.key]);
              return (
                <div key={field.key} className={field.multiline ? 'md:col-span-2' : ''}>
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor={`ov-${field.key}`}
                      className="text-xs font-semibold text-ink-secondary"
                    >
                      {field.label}
                    </label>
                    {unknown ? (
                      <TbcPill />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setValue(field.key, TBC_SENTINEL, { shouldDirty: true })}
                        className="text-xs font-medium text-ink-muted underline hover:text-ink-primary"
                      >
                        Reset to TBC
                      </button>
                    )}
                  </div>
                  {field.multiline ? (
                    <textarea
                      id={`ov-${field.key}`}
                      rows={2}
                      placeholder={field.placeholder}
                      {...register(field.key)}
                      className="bento-input resize-y bg-white"
                    />
                  ) : (
                    <input
                      id={`ov-${field.key}`}
                      type="text"
                      placeholder={field.placeholder}
                      {...register(field.key)}
                      className="bento-input bg-white"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={isSaving} className="btn-primary px-6">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{isSaving ? 'Saving…' : 'Save Overview'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
