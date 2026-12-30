import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';

interface AppShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Iconic rounded Bento shell:
 * Deep Graphite (#1C1D20) outer rail wrapping a rounded Soft Cloud White (#F2F4F1) workspace canvas.
 */
export function AppShell({ title, subtitle, actions, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-graphite-900 lg:p-3">
      <div className="no-print">
        <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col bg-cloud shadow-shell lg:rounded-[28px] lg:overflow-hidden">
        <TopHeader
          title={title}
          subtitle={subtitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
          actions={actions}
        />

        <main className="flex-1 overflow-x-hidden px-4 py-5 sm:px-7 sm:py-6">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
