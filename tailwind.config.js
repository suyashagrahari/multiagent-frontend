/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#000000',
        foreground: '#e5e5e5',
        accent: '#00ff88',
        'accent-secondary': '#00d4ff',
        'card-bg': '#0a0a0a',
        border: '#1a1a1a',
        hover: '#1a1a1a',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'typing': 'typing 1.5s ease-in-out infinite',
        'slide-up': 'slide-up 0.3s ease-out',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': {
            opacity: '1',
            boxShadow: '0 0 20px rgba(0, 255, 136, 0.3)',
          },
          '50%': {
            opacity: '0.7',
            boxShadow: '0 0 30px rgba(0, 255, 136, 0.5)',
          },
        },
        'typing': {
          '0%, 50%, 100%': { opacity: '1' },
          '25%, 75%': { opacity: '0.3' },
        },
        'slide-up': {
          from: {
            opacity: '0',
            transform: 'translateY(10px)',
          },
          to: {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
      },
    },
  },
  plugins: [],
};
