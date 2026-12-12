/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    screens: {
      sm: '600px',
      md: '840px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1440px',
    },
    extend: {
      colors: {
        wompi: {
          purple: '#5B2E8C',
          'purple-light': '#873EFF',
          bg: '#F8F7FF',
          text: '#1A1A1A',
        },
        // Material Design 3 color roles (Wompi purple as primary)
        md: {
          primary: '#5B2E8C',
          onPrimary: '#FFFFFF',
          primaryContainer: '#EADDFF',
          onPrimaryContainer: '#441876',
          inversePrimary: '#EADDFF',
          inverseOnPrimary: '#5B2E8C',
          surface: '#FBFAFF',
          onSurface: '#1C1B1F',
          surfaceVariant: '#E7E0EC',
          onSurfaceVariant: '#49454F',
          outline: '#79747E',
          outlineVariant: '#CAC4D0',
          surfaceContainerLow: '#FFFFFF',
          surfaceContainer: '#F3F2F6',
          surfaceContainerHigh: '#E7E0EC',
          surfaceContainerHighest: '#D8D4DD',
          scrim: 'rgba(0, 0, 0, 0.32)',
        },
        gray: {
          50: '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
          800: '#1F2937',
          900: '#111827',
        },
        green: {
          100: '#DCFCE7',
          500: '#22C55E',
          600: '#16A34A',
        },
        red: {
          100: '#FEE2E2',
          500: '#EF4444',
          600: '#DC2626',
        },
      },
      borderRadius: {
        lg: '12px',
        xl: '16px',
        full: '9999px',
        dialog: '28px',
      },
      boxShadow: {
        soft: '0 8px 30px rgba(0, 0, 0, 0.08)',
        'md-elev-1': '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
        'md-dialog-3': '0 8px 12px rgba(0,0,0,0.3), 0 12px 16px rgba(0,0,0,0.15)',
        'md-bottomsheet-5': '0 12px 16px rgba(0,0,0,0.3), 0 16px 24px rgba(0,0,0,0.15)',
      },
      spacing: {
        '48': '48px',
        '56': '56px',
      },
      minHeight: {
        '44': '44px',
        '48': '48px',
        '56': '56px',
      },
      animation: {
        'fade-in': 'fadeIn 150ms ease-out',
        'scale-in': 'scaleIn 200ms cubic-bezier(0.2, 0, 0, 1)',
        'ripple': 'ripple 400ms ease-out',
        'roll': 'roll 600ms ease-out',
        'spin-slow': 'spin 3s linear infinite',
        'shimmer': 'shimmer 2s infinite',
        'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'dots': 'dots 1.5s steps(4, end) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        ripple: {
          '0%': { transform: 'scale(0)', opacity: '0.5' },
          '100%': { transform: 'scale(4)', opacity: '0' },
        },
        roll: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(0%)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        dots: {
          '0%': { content: 'Loading' },
          '33%': { content: 'Loading.' },
          '66%': { content: 'Loading..' },
          '100%': { content: 'Loading...' },
        },
      },
    },
  },
  plugins: [],
}
