import { LucideIcon, Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-[20px] border border-dashed border-line-strong bg-cloud-50 px-6 py-10 text-center ${className}`}
    >
      <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-full bg-sunshine-soft text-graphite-900">
        <Icon className="h-5 w-5" />
      </div>
      <h4 className="text-base font-bold text-ink-primary">{title}</h4>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-secondary">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
