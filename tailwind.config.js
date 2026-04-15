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
    },
  },
  plugins: [],
}
