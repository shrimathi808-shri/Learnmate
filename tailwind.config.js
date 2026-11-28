/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        midnight: {
          bg: '#080D1A',
          secondary: '#10182A',
          card: '#151F33',
          elevated: '#1B2740',
        },
        accent: {
          blue: '#648CFF',
          violet: '#9B87FF',
        },
        ink: {
          primary: '#F1F5FF',
          muted: '#94A3B8',
        },
        status: {
          success: '#34D399',
          error: '#F87171',
          warning: '#FBBF24',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-blue': '0 0 28px -6px rgba(100, 140, 255, 0.35)',
        'glow-violet': '0 0 28px -6px rgba(155, 135, 255, 0.35)',
        'glass-card': '0 12px 36px -12px rgba(2, 6, 23, 0.75)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '0.85' },
        },
      },
    },
  },
  plugins: [],
};
