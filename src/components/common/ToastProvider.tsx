import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export type ToastTone = 'success' | 'warning' | 'error' | 'info';

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
  dismissToast: () => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);

  const showToast = useCallback((message: string, tone: ToastTone = 'info') => {
    setToast({ id: Date.now(), tone, message });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const Icon =
    toast?.tone === 'success'
      ? CheckCircle2
      : toast?.tone === 'error' || toast?.tone === 'warning'
        ? AlertTriangle
        : Info;

  const badgeClass =
    toast?.tone === 'success'
      ? 'bg-[#DCFCE7] text-[#15803D]'
      : toast?.tone === 'warning'
        ? 'bg-[#FEF3C7] text-[#92400E]'
        : toast?.tone === 'error'
          ? 'bg-[#FEE2E2] text-[#B91C1C]'
          : 'bg-sunshine text-graphite-900';

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            role="status"
            className="no-print fixed bottom-5 right-5 z-[70] flex max-w-sm items-center gap-3 rounded-full border border-graphite-800 bg-graphite-900 py-2.5 pl-2.5 pr-4 text-sm font-medium text-white shadow-bento-dark"
          >
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${badgeClass}`}>
              <Icon className="h-4 w-4" />
            </span>
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={dismissToast}
              className="rounded-full p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
