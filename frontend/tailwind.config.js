/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
        arabic: ['Cairo', 'sans-serif'],
        arabicSerif: ['Amiri', 'serif'],
        arabicModern: ['Tajawal', 'sans-serif'],
        comic: ['Comic Neue', 'cursive'],
        luxury: ['Cinzel', 'serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#009968',
          dark: '#003232',
          light: '#34D399',
          accent: '#007846',
        },
        brand: {
          green: '#009968',
          greenDark: '#003232',
          greenLight: '#34D399',
          teal: '#134141',
          button: '#007846',
          dark: '#003232',
          gray: '#4A4F53',
          border: '#E6E6E6',
        },
        neutral: {
          white: '#FFFFFF',
          offWhite: '#F9FAFB',
          gray100: '#F3F4F6',
          gray300: '#D1D5DB',
          gray500: '#6B7280',
          gray800: '#1F2937',
          black: '#000000',
        },
      },
    },
  },
  plugins: [],
}
