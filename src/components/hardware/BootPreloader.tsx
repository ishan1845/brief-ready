import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { markBootComplete } from '../../utils/session';

const TOTAL_SEGMENTS = 16;

export function BootPreloader() {
  const [visible, setVisible] = useState<boolean>(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;

    const start = performance.now();
    const duration = 1750;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Slight mechanical stepped easing matching theme.mp4
      const eased = t < 0.7 ? t * 1.1 : 0.77 + ((t - 0.7) / 0.3) * 0.23;
      setProgress(Math.min(100, Math.round(eased * 100)));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          markBootComplete();
          setVisible(false);
        }, 260);
      }
    };

    rafId = requestAnimationFrame(tick);
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        markBootComplete();
        setVisible(false);
      }
    };
    window.addEventListener('keydown', onEsc);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onEsc);
    };
  }, [visible]);

  const filledSegments = Math.round((progress / 100) * TOTAL_SEGMENTS);

  const handleSkip = () => {
    markBootComplete();
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#e5e7e9] px-6 text-ink-primary"
          role="status"
          aria-label="BriefReady initializing"
        >
          {/* Subtle etched diagonal PCB corner guide lines matching theme.mp4 00:01-00:05 */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 1440 900"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <path d="M 0 740 L 180 740 L 290 630 L 1150 630 L 1260 740 L 1440 740" stroke="#cfd3d7" strokeWidth="1.5" />
            <path d="M 0 160 L 190 160 L 280 250" stroke="#d5d8dc" strokeWidth="1" />
            <path d="M 1440 160 L 1250 160 L 1160 250" stroke="#d5d8dc" strokeWidth="1" />
            <circle cx="280" cy="250" r="3" fill="#c7cbcf" />
            <circle cx="1160" cy="250" r="3" fill="#c7cbcf" />
          </svg>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 flex flex-col items-center"
          >
            {/* Floating octagonal geometric chip mark */}
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="mb-8 flex h-12 w-12 items-center justify-center"
            >
              <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none" aria-hidden="true">
                <polygon
                  points="15,4 33,4 44,15 44,33 33,44 15,44 4,33 4,15"
                  fill="#33373d"
                  stroke="#1f2226"
                  strokeWidth="1.5"
                />
                <polygon
                  points="18,12 30,12 36,18 36,30 30,36 18,36 12,30 12,18"
                  fill="none"
                  stroke="#e5e7e9"
                  strokeWidth="1.4"
                  strokeOpacity="0.85"
                />
                <circle cx="24" cy="24" r="3.5" fill="#eb4924" />
              </svg>
            </motion.div>

            {/* Recessed segmented horizontal bar (exact match to theme.mp4) */}
            <div className="flex items-center gap-[5px] rounded-[3px] border border-[#c6cacf] bg-[#d9dcdf] px-2.5 py-2 shadow-recessed">
              {Array.from({ length: TOTAL_SEGMENTS }).map((_, idx) => {
                const isActive = idx < filledSegments;
                const isLead = idx === filledSegments - 1 && progress < 100;
                return (
                  <motion.span
                    key={idx}
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0.25,
                      scaleY: isLead ? 1.18 : 1,
                    }}
                    transition={{ duration: 0.12 }}
                    className={`h-2.5 w-1.5 rounded-[1px] ${
                      isLead
                        ? 'bg-signal-orange shadow-led-orange'
                        : isActive
                          ? 'bg-graphite-800'
                          : 'bg-[#aeb3b9]'
                    }`}
                  />
                );
              })}
            </div>

            {/* LOADING... + live percentage */}
            <div className="mt-5 text-center font-mono">
              <div className="text-[11px] font-medium uppercase tracking-[0.26em] text-ink-secondary">
                Loading...
              </div>
              <div className="mt-1.5 text-sm font-semibold tabular-nums tracking-[0.12em] text-ink-primary">
                {progress}%
              </div>
            </div>
          </motion.div>

          <div className="fixed bottom-6 left-6 right-6 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-ink-dim">
            <span>BriefReady · AstroHack_R45</span>
            <button
              type="button"
              onClick={handleSkip}
              className="transition-colors hover:text-ink-primary"
            >
              Skip [ESC]
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
