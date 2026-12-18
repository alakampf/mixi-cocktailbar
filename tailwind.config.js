/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: { DEFAULT: '#FFF4DC', light: '#FFFAEE', dark: '#F5E2B8' },
        ink: { DEFAULT: '#1D2B5F', soft: '#4A5788', faint: '#8C95B8' },
        mango: { DEFAULT: '#FFB52E', dark: '#E08600', light: '#FFE2A3' },
        berry: { DEFAULT: '#F2495C', dark: '#BF2940', light: '#FFC2C9' },
        teal: { DEFAULT: '#19B5AE', dark: '#0C827D', light: '#B5ECE8' },
        lime: { DEFAULT: '#9AD13B', dark: '#699C17', light: '#DCF2B0' },
        grape: { DEFAULT: '#8A63D2', dark: '#5F3FA6', light: '#DACDF6' },
        sky: { DEFAULT: '#6FC4EE', dark: '#3690BF', light: '#CFEBFA' },
      },
      fontFamily: {
        display: ['"Fredoka Variable"', 'Fredoka', '"Arial Rounded MT Bold"', 'system-ui', 'sans-serif'],
        body: ['"Nunito Variable"', 'Nunito', 'system-ui', 'sans-serif'],
      },
      borderRadius: { blob: '2.2rem' },
      screens: { xs: '380px', tall: { raw: '(min-height: 700px)' }, wide: { raw: '(min-aspect-ratio: 5/4) and (min-width: 700px)' } },
    },
  },
  plugins: [],
};
