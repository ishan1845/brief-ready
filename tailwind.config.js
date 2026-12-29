/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Light anodized aluminum / ceramic motherboard palette matched to theme.mp4
        chassis: {
          950: '#e2e4e6', // Primary motherboard aluminum canvas
          900: '#eaeced', // Elevated subtle surface / sidebar
          850: '#eef0f1', // Card header / recessed-light
          800: '#f3f4f5', // Raised ceramic hardware panel
          750: '#d8dbde', // Recessed slot / bay well
          700: '#c7cbcf', // Crisp hairline structural border
          600: '#b3b8be', // Stronger machined edge border
          500: '#8e959e', // Steel rivet / dark hardware outline
        },
        signal: {
          // Safety vermilion-orange LED accent from theme.mp4 + clean status LEDs
          orange: '#eb4924',
          cyan: '#eb4924', // Mapped to primary hardware signal accent for cohesive theme
          emerald: '#16a34a',
          amber: '#d97706',
          crimson: '#dc2626',
        },
        graphite: {
          900: '#1f2226',
          800: '#2d3136',
          700: '#3f444b',
          600: '#575d66',
        },
        ink: {
          primary: '#1e2124', // Matte charcoal headings
          secondary: '#43484f', // Body / primary UI labels
          muted: '#666d76', // Secondary labels / telemetry
          dim: '#878e97', // Micro codes / subtle captions
        },
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        chassis:
          'inset 0 1px 0 rgba(255,255,255,0.92), inset 0 -1px 0 rgba(0,0,0,0.04), 0 6px 20px rgba(24,28,34,0.06), 0 1px 3px rgba(24,28,34,0.06)',
        'chassis-deep':
          'inset 0 1.5px 0 rgba(255,255,255,0.95), 0 18px 40px rgba(24,28,34,0.11), 0 4px 10px rgba(24,28,34,0.06)',
        recessed:
          'inset 0 2px 5px rgba(24,28,34,0.10), inset 0 0 0 1px rgba(24,28,34,0.06), 0 1px 0 rgba(255,255,255,0.85)',
        tactile:
          'inset 0 1px 0 rgba(255,255,255,0.88), 0 2px 0 rgba(0,0,0,0.09), 0 4px 10px rgba(0,0,0,0.07)',
        'tactile-dark':
          'inset 0 1px 0 rgba(255,255,255,0.18), 0 3px 0 #141619, 0 8px 18px rgba(0,0,0,0.22)',
        cartridge:
          'inset 0 1px 0 rgba(255,255,255,0.95), 0 8px 18px rgba(20,24,30,0.10), 0 1px 2px rgba(20,24,30,0.08)',
        'led-orange': '0 0 8px rgba(235,73,36,0.75), 0 0 2px rgba(235,73,36,1)',
        'led-emerald': '0 0 7px rgba(22,163,74,0.6), 0 0 2px rgba(22,163,74,0.9)',
        'led-amber': '0 0 7px rgba(217,119,6,0.6), 0 0 2px rgba(217,119,6,0.9)',
        'led-crimson': '0 0 7px rgba(220,38,38,0.6), 0 0 2px rgba(220,38,38,0.9)',
        'led-cyan': '0 0 8px rgba(235,73,36,0.72), 0 0 2px rgba(235,73,36,1)',
      },
      backgroundImage: {
        'pcb-grid':
          'linear-gradient(to right, rgba(30,33,36,0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,33,36,0.032) 1px, transparent 1px)',
        'brushed-metal':
          'linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.0) 35%, rgba(0,0,0,0.018) 100%)',
        'aluminum-surface':
          'linear-gradient(160deg, #f4f5f6 0%, #e7e9eb 52%, #dfe2e5 100%)',
      },
      backgroundSize: {
        'pcb-grid': '32px 32px',
      },
      keyframes: {
        ledPulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
        signalTravel: {
          '0%': { strokeDashoffset: '420' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      animation: {
        'led-pulse': 'ledPulse 1.5s ease-in-out infinite',
        'signal-travel': 'signalTravel 3.2s linear infinite',
      },
    },
  },
  plugins: [],
};
