/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        palmas: {
          dark: '#111827',
          red: '#E11D48',
          redHover: '#BE123C',
          green: '#16A34A',
          greenHover: '#15803D',
          bg: '#F3F4F6',
          surface: '#FFFFFF',
          muted: '#6B7280',
          border: '#E5E7EB',
        },
        estado: {
          disponible: '#2563EB',
          ocupadaVerde: '#16A34A',
          ocupadaAmarillo: '#D97706',
          ocupadaRojo: '#E11D48',
          vencida: '#991B1B',
          limpieza: '#EA580C',
          reservada: '#7C3AED',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(17, 24, 39, 0.06), 0 2px 6px -1px rgba(17, 24, 39, 0.04)',
      },
      keyframes: {
        pulsoSuave: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(225, 29, 72, 0.35)' },
          '50%': { boxShadow: '0 0 0 8px rgba(225, 29, 72, 0)' },
        },
      },
      animation: {
        pulsoSuave: 'pulsoSuave 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
