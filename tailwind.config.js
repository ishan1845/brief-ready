/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        graphite: {
          DEFAULT: '#1C1D20',
          950: '#131417',
          900: '#1C1D20',
          800: '#27292E',
          700: '#35383F',
          600: '#494D57',
        },
        cloud: {
          DEFAULT: '#F2F4F1',
          50: '#FAFBF9',
          100: '#F2F4F1',
          200: '#E8EBE6',
          300: '#DCE0D9',
        },
        sunshine: {
          DEFAULT: '#FFC928',
          hover: '#F5BC16',
          soft: '#FFF6D6',
          text: '#7A5900',
        },
        line: {
          subtle: '#E4E7E2',
          strong: '#CFD4CC',
        },
        ink: {
          primary: '#1C1D20',
          secondary: '#646870',
          muted: '#868B94',
        },
        status: {
          confirmed: {
            text: '#15803D',
            bg: '#DCFCE7',
          },
          unclear: {
            text: '#92400E',
            bg: '#FEF3C7',
          },
          missing: {
            text: '#B91C1C',
            bg: '#FEE2E2',
          },
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        bento: '0 2px 12px rgba(28, 29, 32, 0.04)',
        'bento-hover': '0 10px 28px rgba(28, 29, 32, 0.08)',
        'bento-dark': '0 14px 36px rgba(28, 29, 32, 0.22)',
        pill: '0 2px 8px rgba(28, 29, 32, 0.06)',
        shell: '0 20px 60px rgba(28, 29, 32, 0.16)',
      },
      borderRadius: {
        shell: '28px',
        bento: '24px',
        inner: '16px',
      },
    },
  },
  plugins: [],
};
