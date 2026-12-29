import { motion } from 'framer-motion';

export interface CartridgeItem {
  id: string;
  slotCode: string;
  label: string;
  badge?: string | number;
  accent?: 'cyan' | 'emerald' | 'amber' | 'crimson';
}

interface SlidingCartridgeRackProps {
  items: CartridgeItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
  className?: string;
}

const ACCENT_DOT: Record<NonNullable<CartridgeItem['accent']>, string> = {
  cyan: 'bg-signal-orange shadow-led-orange',
  emerald: 'bg-signal-emerald shadow-led-emerald',
  amber: 'bg-signal-amber shadow-led-amber',
  crimson: 'bg-signal-crimson shadow-led-crimson',
};

const ACCENT_TEXT: Record<NonNullable<CartridgeItem['accent']>, string> = {
  cyan: 'text-[#c23b1c]',
  emerald: 'text-[#15803d]',
  amber: 'text-[#b45309]',
  crimson: 'text-[#b91c1c]',
};

export function SlidingCartridgeRack({
  items,
  activeId,
  onChange,
  layoutId = 'cartridge-active-indicator',
  className = '',
}: SlidingCartridgeRackProps) {
  return (
    <div
      className={`recessed-oled flex items-center gap-1 overflow-x-auto p-1.5 ${className}`}
      role="tablist"
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        const accent = item.accent ?? 'cyan';
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`relative flex shrink-0 items-center gap-2 rounded-[4px] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.11em] transition-colors ${
              isActive ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-primary'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                className="absolute inset-0 rounded-[4px] border border-chassis-600 bg-white shadow-tactile"
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                  isActive ? ACCENT_DOT[accent] : 'bg-ink-dim opacity-45'
                }`}
              />
              <span className="text-[9px] text-ink-dim">{item.slotCode}</span>
              <span className={isActive ? 'font-semibold' : ''}>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-[2px] border border-chassis-700 bg-chassis-900 px-1.5 py-0.5 text-[10px] font-semibold ${
                    isActive ? ACCENT_TEXT[accent] : 'text-ink-muted'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
