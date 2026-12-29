import { ProjectRecord } from '../../types/briefready';
import { formatTimestamp, isTbcValue, normalizeTbcField } from '../../utils/readiness';

interface PdfPreviewSheetProps {
  project: ProjectRecord;
}

export function PdfPreviewSheet({ project }: PdfPreviewSheetProps) {
  const { overview, requirements, deliverables, clarification_questions, risks } =
    project.brief;

  const confirmed = requirements.filter((r) => r.category === 'confirmed');
  const unclear = requirements.filter((r) => r.category === 'unclear');
  const contradictions = requirements.filter((r) => r.category === 'contradiction');
  const outOfScope = requirements.filter((r) => r.category === 'out_of_scope');

  const renderValue = (val: string) => {
    const normalized = normalizeTbcField(val);
    if (isTbcValue(normalized)) {
      return (
        <span className="inline-block rounded-[2px] border border-dashed border-amber-600/60 bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-800">
          To be confirmed
        </span>
      );
    }
    return <span>{normalized}</span>;
  };

  return (
    <article className="print-sheet mx-auto max-w-[820px] rounded-[4px] border border-chassis-600 bg-[#f7f8fa] p-6 text-[#111827] shadow-2xl sm:p-10">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#111827] pb-5">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            BriefReady · Evidence-Backed Project Brief
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
            {overview.project_name || project.title}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Client: {normalizeTbcField(overview.client_name)} · Revision r{project.revision}
          </p>
        </div>

        <div className="rounded-[3px] border border-slate-300 bg-white px-4 py-2.5 text-right font-mono">
          <div className="text-[9px] uppercase tracking-[0.14em] text-slate-500">
            Readiness Score
          </div>
          <div className="text-xl font-bold text-slate-900">{project.readiness_score}%</div>
          <div className="text-[9px] text-slate-400">
            {formatTimestamp(project.updated_at)}
          </div>
        </div>
      </header>

      {/* Overview table */}
      <section className="mt-6">
        <h2 className="border-b border-slate-300 pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700">
          01 · Project Overview & Commercials
        </h2>
        <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2.5 text-xs sm:grid-cols-2">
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
            <div key={label} className="border-b border-slate-200 pb-2">
              <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-slate-500">
                {label}
              </dt>
              <dd className="mt-0.5 text-slate-900">{renderValue(value ?? '')}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Confirmed Requirements */}
      <section className="mt-6">
        <h2 className="border-b border-slate-300 pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-800">
          02 · Confirmed Requirements ({confirmed.length})
        </h2>
        {confirmed.length === 0 ? (
          <p className="mt-2 font-mono text-[11px] text-slate-500">
            No confirmed requirements locked yet.
          </p>
        ) : (
          <ul className="mt-2.5 space-y-2">
            {confirmed.map((item) => (
              <li key={item.id} className="rounded-[2px] border border-emerald-200 bg-emerald-50/50 p-2.5 text-xs">
                <div className="font-semibold text-slate-900">
                  {item.title}{' '}
                  <span className="font-mono text-[9px] uppercase text-emerald-700">
                    [{item.priority}]
                  </span>
                </div>
                <p className="mt-0.5 text-slate-700">{item.description}</p>
                {item.source_span && (
                  <p className="mt-1 font-mono text-[10px] italic text-slate-500">
                    Quote [{item.source_span.start_index}:{item.source_span.end_index}]: “
                    {item.source_span.quote}”
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Unclear & Contradictions */}
      <section className="mt-6">
        <h2 className="border-b border-slate-300 pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-amber-800">
          03 · Unclear Items & Contradictions ({unclear.length + contradictions.length})
        </h2>
        {unclear.length + contradictions.length === 0 ? (
          <p className="mt-2 font-mono text-[11px] text-slate-500">
            No unresolved ambiguities or contradictions.
          </p>
        ) : (
          <ul className="mt-2.5 space-y-2">
            {[...contradictions, ...unclear].map((item) => (
              <li
                key={item.id}
                className={`rounded-[2px] border p-2.5 text-xs ${
                  item.category === 'contradiction'
                    ? 'border-red-200 bg-red-50/60'
                    : 'border-amber-200 bg-amber-50/60'
                }`}
              >
                <div className="font-semibold text-slate-900">
                  <span className="mr-1.5 font-mono text-[9px] uppercase">
                    [{item.category}]
                  </span>
                  {item.title}
                </div>
                <p className="mt-0.5 text-slate-700">{item.description}</p>
                {item.source_span && (
                  <p className="mt-1 font-mono text-[10px] italic text-slate-500">
                    Quote [{item.source_span.start_index}:{item.source_span.end_index}]: “
                    {item.source_span.quote}”
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Out of Scope */}
      <section className="mt-6">
        <h2 className="border-b border-slate-300 pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700">
          04 · Out of Scope — Explicit Exclusions Only ({outOfScope.length})
        </h2>
        {outOfScope.length === 0 ? (
          <p className="mt-2 rounded-[2px] border border-dashed border-slate-300 bg-white p-2.5 font-mono text-[11px] text-slate-600">
            No explicit exclusions stated in client request. Add confirmed exclusions manually or
            confirm with client.
          </p>
        ) : (
          <ul className="mt-2.5 space-y-1.5 text-xs">
            {outOfScope.map((item) => (
              <li key={item.id} className="rounded-[2px] border border-slate-200 bg-white p-2">
                <strong className="text-slate-900">{item.title}:</strong>{' '}
                <span className="text-slate-700">{item.description}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Deliverables */}
      <section className="mt-6">
        <h2 className="border-b border-slate-300 pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700">
          05 · Deliverables Checklist ({deliverables.length})
        </h2>
        {deliverables.length === 0 ? (
          <p className="mt-2 font-mono text-[11px] text-slate-500">
            Deliverables to be confirmed with client.
          </p>
        ) : (
          <table className="mt-2.5 w-full border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-slate-300 font-mono text-[9px] uppercase text-slate-500">
                <th className="py-1.5 pr-2">Deliverable</th>
                <th className="py-1.5 px-2">Owner</th>
                <th className="py-1.5 px-2">Due</th>
                <th className="py-1.5 pl-2">Definition of Done</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {deliverables.map((d) => (
                <tr key={d.id}>
                  <td className="py-2 pr-2 font-medium text-slate-900">
                    {d.completed ? '☑ ' : '☐ '}
                    {d.title}
                  </td>
                  <td className="py-2 px-2">{renderValue(d.owner)}</td>
                  <td className="py-2 px-2">{renderValue(d.due_date)}</td>
                  <td className="py-2 pl-2">{renderValue(d.acceptance_criteria)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Questions & Risks Footer */}
      {(clarification_questions.length > 0 || risks.length > 0) && (
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <h2 className="border-b border-slate-300 pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700">
              06 · Clarification Questions
            </h2>
            <ol className="mt-2 list-decimal space-y-1 pl-4 text-[11px] text-slate-700">
              {clarification_questions.map((q) => (
                <li key={q.id}>
                  {q.question}{' '}
                  <span className="font-mono text-[9px] uppercase text-slate-500">
                    ({q.status})
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="border-b border-slate-300 pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700">
              07 · Risk Flags
            </h2>
            <ul className="mt-2 space-y-1 text-[11px] text-slate-700">
              {risks.map((r) => (
                <li key={r.id}>
                  <span className="font-mono text-[9px] font-bold uppercase text-red-700">
                    [{r.severity}]
                  </span>{' '}
                  {r.title}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <footer className="mt-8 flex items-center justify-between border-t border-slate-300 pt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">
        <span>Generated by BriefReady · Team AstroHack_R45</span>
        <span>Epistemic Policy: Source-Anchored · Zero Fabrication</span>
      </footer>
    </article>
  );
}
