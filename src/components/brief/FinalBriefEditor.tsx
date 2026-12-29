import { useEffect, useState } from 'react';
import { Eye, FileCode2, Loader2, RefreshCw, Save } from 'lucide-react';
import { ProjectRecord } from '../../types/briefready';
import { HardwareCard } from '../hardware/HardwareCard';
import { CopyButton } from '../common/CopyButton';
import { generateBriefMarkdown } from '../../utils/formatExport';

interface FinalBriefEditorProps {
  project: ProjectRecord;
  isSaving: boolean;
  onSaveMarkdown: (markdown: string) => Promise<void>;
}

export function FinalBriefEditor({
  project,
  isSaving,
  onSaveMarkdown,
}: FinalBriefEditorProps) {
  const [markdown, setMarkdown] = useState<string>(
    project.brief.final_summary_markdown || generateBriefMarkdown(project)
  );
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');

  useEffect(() => {
    setMarkdown(project.brief.final_summary_markdown || generateBriefMarkdown(project));
  }, [project.id, project.brief.final_summary_markdown]);

  const handleRegenerateFromStructured = () => {
    setMarkdown(generateBriefMarkdown(project));
  };

  return (
    <HardwareCard
      code="DOC-FINAL"
      title="Final Brief Editor (Markdown)"
      subtitle="Editable master document synced with Export & History."
      accent="emerald"
      headerRight={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode(mode === 'edit' ? 'preview' : 'edit')}
            className="tactile-btn py-1.5 text-[10px]"
          >
            {mode === 'edit' ? (
              <>
                <Eye className="h-3 w-3" />
                <span>Preview</span>
              </>
            ) : (
              <>
                <FileCode2 className="h-3 w-3" />
                <span>Edit</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleRegenerateFromStructured}
            className="tactile-btn py-1.5 text-[10px]"
            title="Rebuild Markdown from current structured tabs"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Sync</span>
          </button>
          <CopyButton text={markdown} label="Copy MD" />
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void onSaveMarkdown(markdown)}
            className="tactile-btn-emerald py-1.5 text-[10px]"
          >
            {isSaving ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Save className="h-3 w-3" />
            )}
            <span>Save Brief</span>
          </button>
        </div>
      }
    >
      {mode === 'edit' ? (
        <textarea
          value={markdown}
          onChange={(e) => setMarkdown(e.target.value)}
          rows={22}
          className="hardware-input min-h-[460px] resize-y leading-relaxed"
          aria-label="Final brief markdown editor"
        />
      ) : (
        <div className="recessed-oled min-h-[460px] space-y-2 p-5 text-sm leading-relaxed text-ink-secondary">
          {markdown.split('\n').map((line, i) => {
            if (line.startsWith('# ')) {
              return (
                <h1 key={i} className="border-b border-chassis-700 pb-2 font-display text-2xl font-bold text-ink-primary">
                  {line.slice(2)}
                </h1>
              );
            }
            if (line.startsWith('## ')) {
              return (
                <h2 key={i} className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#c23b1c]">
                  {line.slice(3)}
                </h2>
              );
            }
            if (line.startsWith('> ')) {
              return (
                <blockquote key={i} className="border-l-2 border-signal-orange/50 pl-3 font-mono text-xs text-ink-muted">
                  {line.slice(2)}
                </blockquote>
              );
            }
            if (line.startsWith('- ')) {
              return (
                <div key={i} className="flex items-start gap-2 pl-2 text-xs">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-signal-emerald" />
                  <span>{line.slice(2)}</span>
                </div>
              );
            }
            if (line.trim() === '') {
              return <div key={i} className="h-1.5" />;
            }
            return (
              <p key={i} className="text-xs text-ink-secondary">
                {line}
              </p>
            );
          })}
        </div>
      )}
    </HardwareCard>
  );
}
