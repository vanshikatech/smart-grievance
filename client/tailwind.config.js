/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        civic: {
          navy: '#0B2545',
          slate: '#134074',
          blue: '#1D4ED8',
          accent: '#8DA9C4',
          ice: '#EEF4F8',
          teal: '#0D9488',
          amber: '#D97706',
          red: '#DC2626',
          green: '#16A34A',
          purple: '#7C3AED'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
