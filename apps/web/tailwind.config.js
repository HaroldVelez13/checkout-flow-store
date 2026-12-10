/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        wompi: {
          purple: '#5B2E8C',
          'purple-light': '#873EFF',
          bg: '#F8F7FF',
          text: '#1A1A1A',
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
      },
      boxShadow: {
        soft: '0 8px 30px rgba(0, 0, 0, 0.08)',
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
    },
  },
  plugins: [],
}
