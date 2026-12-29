import React from 'react';
import { LucideIcon, Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  code?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  code = 'EMPTY_SLOT',
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`recessed-oled flex flex-col items-center justify-center px-6 py-10 text-center ${className}`}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[3px] border border-chassis-700 bg-chassis-850 text-ink-muted">
        <Icon className="h-5 w-5" />
      </div>
      <span className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-dim">
        {code}
      </span>
      <h4 className="font-display text-sm font-semibold text-ink-primary">{title}</h4>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
