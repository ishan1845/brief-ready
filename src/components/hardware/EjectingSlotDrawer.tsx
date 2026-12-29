import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface EjectingSlotDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  slotCode?: string;
  subtitle?: string;
  widthClass?: string;
  children: React.ReactNode;
}

export function EjectingSlotDrawer({
  open,
  onClose,
  title,
  slotCode = 'AUX-BAY',
  subtitle,
  widthClass = 'max-w-xl',
  children,
}: EjectingSlotDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-graphite-900/35 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%', opacity: 0.7 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.7 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className={`relative z-10 flex h-full w-full ${widthClass} flex-col border-l border-chassis-600 bg-chassis-900 shadow-chassis-deep`}
          >
            <div className="h-[3px] w-full bg-signal-orange" />

            <div className="flex items-start justify-between gap-3 border-b border-chassis-700 bg-chassis-800 px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-[2px] border border-signal-orange/40 bg-signal-orange/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c23b1c]">
                    {slotCode}
                  </span>
                  <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink-primary">
                    {title}
                  </h2>
                </div>
                {subtitle && <p className="mt-1 text-xs text-ink-muted">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="tactile-btn px-2 py-1.5"
                aria-label="Eject drawer"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Eject</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
