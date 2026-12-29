import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { useWorkspace } from '../../context/WorkspaceContext';

interface AppShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ title, subtitle, actions, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { toast, dismissToast } = useWorkspace();

  const toastStyles =
    toast?.tone === 'emerald'
      ? 'border-signal-emerald/50 bg-white text-[#15803d]'
      : toast?.tone === 'amber'
        ? 'border-signal-amber/50 bg-white text-[#b45309]'
        : toast?.tone === 'crimson'
          ? 'border-signal-crimson/50 bg-white text-[#b91c1c]'
          : 'border-signal-orange/50 bg-white text-[#c23b1c]';

  return (
    <div className="flex min-h-screen w-full bg-chassis-950 text-ink-primary">
      <div className="no-print">
        <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          title={title}
          subtitle={subtitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
          actions={actions}
        />

        <main className="relative flex-1 overflow-x-hidden px-4 py-5 sm:px-6 sm:py-6">
          <div className="pointer-events-none fixed inset-0 -z-10 bg-pcb-grid bg-[length:32px_32px] opacity-60" />
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className={`no-print fixed bottom-5 right-5 z-[60] flex max-w-sm items-center gap-3 rounded-[4px] border px-4 py-3 font-mono text-xs font-medium shadow-chassis-deep ${toastStyles}`}
            role="status"
          >
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={dismissToast}
              className="opacity-70 transition-opacity hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
