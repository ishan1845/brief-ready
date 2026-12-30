import { ProjectRecord } from '../../types/briefready';
import { formatTimestamp, isTbcValue, normalizeTbcField } from '../../utils/readiness';

interface PdfPreviewSheetProps {
  project: ProjectRecord;
}

export function PdfPreviewSheet({ project }: PdfPreviewSheetProps) {
  const { overview, requirements, deliverables, clarification_questions, risks } =
    project.brief;

  const confirmed = requirements.filter((r) => r.category === 'confirmed');
  const pending = requirements.filter(
    (r) => r.category === 'contradiction' || r.category === 'unclear'
  );
  const outOfScope = requirements.filter((r) => r.category === 'out_of_scope');

  const renderField = (val: string) => {
    const clean = normalizeTbcField(val);
    if (isTbcValue(clean)) {
      return (
        <span className="inline-block rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#92400E]">
          To be confirmed
        </span>
      );
    }
    return <span className="text-graphite-900">{clean}</span>;
  };

  return (
    <article className="print-sheet mx-auto max-w-[820px] rounded-[24px] border border-line-subtle bg-white p-6 text-graphite-900 shadow-bento sm:p-10">
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-[20px] bg-graphite-900 p-6 text-white">
        <div>
          <span className="inline-block rounded-full bg-sunshine px-3 py-0.5 text-xs font-bold text-graphite-900">
            BriefReady · Evidence-Backed Brief
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight">
            {overview.project_name || project.title}
          </h1>
          <p className="mt-1 text-sm text-white/70">
            Client: {normalizeTbcField(overview.client_name)} · Revision r{project.revision}
          </p>
        </div>

        <div className="rounded-[16px] bg-graphite-800 px-5 py-3 text-right">
          <div className="text-xs text-white/60">Readiness</div>
          <div className="text-3xl font-extrabold text-sunshine tabular-nums">
            {project.readiness_score}%
          </div>
          <div className="text-[11px] text-white/50">{formatTimestamp(project.updated_at)}</div>
        </div>
      </header>

      <section className="mt-7">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink-secondary">
          1. Project Overview
        </h2>
        <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            ['Objective', overview.objective],
            ['Target Audience', overview.target_audience],
            ['Deadline', overview.deadline],
            ['Budget', overview.budget],
            ['Page Count', overview.page_count],
            ['Content Owner', overview.content_owner],
            ['Technical Stack', overview.technical_stack],
            ['Definition of Done', overview.definition_of_done],
          ].map(([label, value]) => (
            <div key={label} className="rounded-[14px] bg-cloud-50 p-3.5 text-sm">
              <dt className="text-xs font-semibold text-ink-secondary">{label}</dt>
              <dd className="mt-1">{renderField(value ?? '')}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-7">
        <h2 className="text-sm font-bold uppercase tracking-wide text-[#15803D]">
          2. Confirmed Requirements ({confirmed.length})
        </h2>
        {confirmed.length === 0 ? (
          <p className="mt-2 rounded-[14px] bg-cloud-50 p-3.5 text-sm text-ink-secondary">
            No confirmed requirements locked yet.
          </p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {confirmed.map((item) => (
              <li key={item.id} className="rounded-[14px] bg-[#DCFCE7]/45 p-3.5 text-sm">
                <div className="font-bold text-graphite-900">{item.title}</div>
                <p className="mt-0.5 text-ink-secondary">{item.description}</p>
                {item.source_span && (
                  <p className="mt-1.5 text-xs italic text-[#14532D]">
                    “{item.source_span.quote}” [{item.source_span.start_index}:
                    {item.source_span.end_index}]
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-7">
        <h2 className="text-sm font-bold uppercase tracking-wide text-[#92400E]">
          3. Unclear & Conflicting Items ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <p className="mt-2 rounded-[14px] bg-cloud-50 p-3.5 text-sm text-ink-secondary">
            No unresolved items remaining.
          </p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {pending.map((item) => (
              <li
                key={item.id}
                className={`rounded-[14px] p-3.5 text-sm ${
                  item.category === 'contradiction' ? 'bg-[#FEE2E2]/65' : 'bg-[#FEF3C7]/65'
                }`}
              >
                <div className="font-bold text-graphite-900">{item.title}</div>
                <p className="mt-0.5 text-ink-secondary">{item.description}</p>
                {item.source_span && (
                  <p className="mt-1.5 text-xs italic text-graphite-900/75">
                    “{item.source_span.quote}”
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-7">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink-secondary">
          4. Out of Scope ({outOfScope.length})
        </h2>
        {outOfScope.length === 0 ? (
          <p className="mt-2 rounded-[14px] border border-dashed border-line-strong bg-cloud-50 p-3.5 text-sm text-ink-secondary">
            No exclusions were stated by the client. Add confirmed exclusions manually or ask the
            client first.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {outOfScope.map((item) => (
              <li key={item.id} className="rounded-[14px] bg-cloud-50 p-3 text-sm">
                <strong>{item.title}:</strong> {item.description}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-7">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink-secondary">
          5. Deliverables ({deliverables.length})
        </h2>
        {deliverables.length === 0 ? (
          <p className="mt-2 text-sm text-ink-secondary">To be confirmed with client.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line-subtle text-xs font-semibold text-ink-secondary">
                  <th className="py-2 pr-3">Deliverable</th>
                  <th className="px-2 py-2">Owner</th>
                  <th className="px-2 py-2">Due</th>
                  <th className="py-2 pl-2">Done When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {deliverables.map((d) => (
                  <tr key={d.id}>
                    <td className="py-2.5 pr-3 font-medium">
                      {d.completed ? '✓ ' : '○ '}
                      {d.title}
                    </td>
                    <td className="px-2 py-2.5">{renderField(d.owner)}</td>
                    <td className="px-2 py-2.5">{renderField(d.due_date)}</td>
                    <td className="py-2.5 pl-2">{renderField(d.acceptance_criteria)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {(clarification_questions.length > 0 || risks.length > 0) && (
        <section className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-[16px] bg-cloud-50 p-4">
            <h2 className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
              Open Questions
            </h2>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs text-ink-primary">
              {clarification_questions.map((q) => (
                <li key={q.id}>{q.question}</li>
              ))}
            </ol>
          </div>
          <div className="rounded-[16px] bg-cloud-50 p-4">
            <h2 className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
              Risk Flags
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs text-ink-primary">
              {risks.map((r) => (
                <li key={r.id}>
                  <strong className="uppercase">{r.severity}:</strong> {r.title}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle pt-4 text-xs text-ink-muted">
        <span>Generated by BriefReady · Team AstroHack_R45</span>
        <span>Source-anchored · Zero fabrication</span>
      </footer>
    </article>
  );
}
