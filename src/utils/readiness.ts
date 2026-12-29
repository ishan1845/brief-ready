import {
  ProjectBrief,
  ProjectOverviewFields,
  TBC_SENTINEL,
} from '../types/briefready';

export const CRITICAL_OVERVIEW_FIELDS: Array<{
  key: keyof ProjectOverviewFields;
  label: string;
}> = [
  { key: 'deadline', label: 'Deadline' },
  { key: 'budget', label: 'Budget' },
  { key: 'page_count', label: 'Page Count' },
  { key: 'content_owner', label: 'Content Owner' },
  { key: 'definition_of_done', label: 'Definition of Done' },
  { key: 'technical_stack', label: 'Technical Stack' },
];

export function isTbcValue(value: string | null | undefined): boolean {
  if (!value) return true;
  const normalized = value.trim().toLowerCase();
  return (
    normalized === '' ||
    normalized === TBC_SENTINEL.toLowerCase() ||
    normalized === 'tbc' ||
    normalized === 'tbd' ||
    normalized === 'unknown' ||
    normalized === 'not specified'
  );
}

export function normalizeTbcField(value: string | null | undefined): string {
  return isTbcValue(value) ? TBC_SENTINEL : value!.trim();
}

export function countTbcOverviewFields(overview: ProjectOverviewFields): number {
  return CRITICAL_OVERVIEW_FIELDS.reduce(
    (count, field) => count + (isTbcValue(overview[field.key]) ? 1 : 0),
    0
  );
}

export interface ReadinessBreakdown {
  score: number;
  label: 'CRITICAL' | 'FRAGILE' | 'PARTIAL' | 'HIGH' | 'LOCKED';
  colorClass: string;
  confirmedRatio: number;
  evidenceCoverage: number;
  tbcFieldsCount: number;
  contradictionsCount: number;
  unclearCount: number;
}

/**
 * Deterministic client-side readout computed ONLY from actual brief data
 * returned by the backend or edited by the user (never invents facts).
 */
export function computeReadinessBreakdown(
  brief: ProjectBrief | null | undefined,
  backendScore?: number
): ReadinessBreakdown {
  if (!brief) {
    return {
      score: 0,
      label: 'CRITICAL',
      colorClass: 'text-signal-crimson',
      confirmedRatio: 0,
      evidenceCoverage: 0,
      tbcFieldsCount: CRITICAL_OVERVIEW_FIELDS.length,
      contradictionsCount: 0,
      unclearCount: 0,
    };
  }

  const confirmed = brief.requirements.filter((r) => r.category === 'confirmed');
  const unclear = brief.requirements.filter((r) => r.category === 'unclear');
  const contradictions = brief.requirements.filter((r) => r.category === 'contradiction');
  const totalEvaluated = confirmed.length + unclear.length + contradictions.length;

  const confirmedRatio =
    totalEvaluated > 0 ? Math.round((confirmed.length / totalEvaluated) * 100) : 0;

  const anchoredItems = [...confirmed, ...unclear];
  const withEvidence = anchoredItems.filter(
    (item) => item.source_span && item.source_span.quote.trim().length > 0
  ).length;
  const evidenceCoverage =
    anchoredItems.length > 0 ? Math.round((withEvidence / anchoredItems.length) * 100) : 0;

  const tbcFieldsCount = countTbcOverviewFields(brief.overview);

  let score = backendScore;
  if (typeof score !== 'number' || Number.isNaN(score)) {
    const overviewScore =
      ((CRITICAL_OVERVIEW_FIELDS.length - tbcFieldsCount) /
        CRITICAL_OVERVIEW_FIELDS.length) *
      35;
    const reqScore = totalEvaluated > 0 ? (confirmed.length / totalEvaluated) * 45 : 0;
    const evidenceScore = (evidenceCoverage / 100) * 20;
    const penalty = contradictions.length * 10 + unclear.length * 2;
    score = Math.max(0, Math.min(100, Math.round(overviewScore + reqScore + evidenceScore - penalty)));
  } else {
    score = Math.max(0, Math.min(100, Math.round(score)));
  }

  let label: ReadinessBreakdown['label'] = 'CRITICAL';
  let colorClass = 'text-signal-crimson';

  if (score >= 88) {
    label = 'LOCKED';
    colorClass = 'text-signal-emerald';
  } else if (score >= 70) {
    label = 'HIGH';
    colorClass = 'text-signal-emerald';
  } else if (score >= 48) {
    label = 'PARTIAL';
    colorClass = 'text-signal-amber';
  } else if (score >= 25) {
    label = 'FRAGILE';
    colorClass = 'text-signal-amber';
  }

  return {
    score,
    label,
    colorClass,
    confirmedRatio,
    evidenceCoverage,
    tbcFieldsCount,
    contradictionsCount: contradictions.length,
    unclearCount: unclear.length,
  };
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 45) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatSpanBadge(start: number, end: number): string {
  return `[${start}:${end}]`;
}
