/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Source Serif 4 Variable"', 'Georgia', 'serif'],
      },
      colors: {
        ink: '#191919',
        garnet: '#73000a',
        mist: '#F4F3F3',
      },
    },
  },
  plugins: [],
}
