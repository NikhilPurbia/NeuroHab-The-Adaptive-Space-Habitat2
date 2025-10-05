/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        deepspace: '#0A0F1E',
        navyglow: '#1B2D5C',
        neonblue: '#4C7CF3',
        cosmicviolet: '#9C6DFD',
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        rajdhani: ['Rajdhani', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(76, 124, 243, 0.5)',
        violetGlow: '0 0 20px rgba(156, 109, 253, 0.5)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
