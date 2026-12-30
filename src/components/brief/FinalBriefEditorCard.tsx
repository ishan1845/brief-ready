import { useEffect, useState } from 'react';
import { Eye, FileCode2, Loader2, RefreshCw, Save } from 'lucide-react';
import { ProjectRecord } from '../../types/briefready';
import { CopyButton } from '../common/CopyButton';
import { generateBriefMarkdown } from '../../utils/formatExport';

interface FinalBriefEditorCardProps {
  project: ProjectRecord;
  isSaving: boolean;
  onSaveMarkdown: (markdown: string) => Promise<void>;
}

export function FinalBriefEditorCard({
  project,
  isSaving,
  onSaveMarkdown,
}: FinalBriefEditorCardProps) {
  const [markdown, setMarkdown] = useState(
    project.brief.final_summary_markdown || generateBriefMarkdown(project)
  );
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');

  useEffect(() => {
    setMarkdown(project.brief.final_summary_markdown || generateBriefMarkdown(project));
  }, [project.id, project.brief.final_summary_markdown]);

  return (
    <section className="bento-card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink-primary">Final Editable Brief</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Polish the final text before exporting or sharing your A4 PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode(mode === 'edit' ? 'preview' : 'edit')}
            className="btn-secondary px-3.5 py-1.5 text-xs"
          >
            {mode === 'edit' ? <Eye className="h-3.5 w-3.5" /> : <FileCode2 className="h-3.5 w-3.5" />}
            <span>{mode === 'edit' ? 'Preview' : 'Edit'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMarkdown(generateBriefMarkdown(project))}
            className="btn-secondary px-3.5 py-1.5 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sync from Tabs</span>
          </button>
          <CopyButton text={markdown} label="Copy Markdown" />
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void onSaveMarkdown(markdown)}
            className="btn-primary px-4 py-1.5 text-xs"
          >
            {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save Brief</span>
          </button>
        </div>
      </div>

      {mode === 'edit' ? (
        <textarea
          value={markdown}
          onChange={(e) => setMarkdown(e.target.value)}
          rows={20}
          className="bento-input min-h-[440px] resize-y font-mono text-sm leading-relaxed"
          aria-label="Final brief markdown editor"
        />
      ) : (
        <div className="min-h-[440px] space-y-2 rounded-[18px] border border-line-subtle bg-cloud-50 p-6 text-sm leading-relaxed text-ink-secondary">
          {markdown.split('\n').map((line, idx) => {
            if (line.startsWith('# ')) {
              return (
                <h1 key={idx} className="border-b border-line-subtle pb-2 text-2xl font-extrabold text-ink-primary">
                  {line.slice(2)}
                </h1>
              );
            }
            if (line.startsWith('## ')) {
              return (
                <h2 key={idx} className="pt-4 text-base font-bold text-ink-primary">
                  {line.slice(3)}
                </h2>
              );
            }
            if (line.startsWith('> ')) {
              return (
                <blockquote key={idx} className="rounded-[12px] bg-sunshine-soft px-4 py-2 text-xs font-medium text-graphite-900">
                  {line.slice(2)}
                </blockquote>
              );
            }
            if (line.startsWith('- ')) {
              return (
                <p key={idx} className="pl-3 text-sm text-ink-secondary">
                  • {line.slice(2)}
                </p>
              );
            }
            if (!line.trim()) return <div key={idx} className="h-1.5" />;
            return <p key={idx}>{line}</p>;
          })}
        </div>
      )}
    </section>
  );
}
