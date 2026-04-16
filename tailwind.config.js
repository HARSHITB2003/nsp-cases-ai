/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: { bg: '#0a0a0f', surface: '#12121a' },
        accent: { cyan: '#00e5ff', green: '#00ff88', purple: '#a855f7', amber: '#ff9f1c' },
        text: { primary: '#ffffff', secondary: '#94a3b8' },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"Outfit"', 'sans-serif'],
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 15px 2px var(--glow-color)' },
          '50%': { boxShadow: '0 0 30px 8px var(--glow-color)' },
        },
        'scanline': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        'shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-4px)' },
          '40%, 80%': { transform: 'translateX(4px)' },
        },
      },
      animation: {
        'pulse-glow': 'pulse-glow 1.5s ease-in-out infinite',
        'scanline': 'scanline 0.6s ease-out forwards',
        'shake': 'shake 0.4s ease-in-out',
      },
    },
  },
  plugins: [],
}
