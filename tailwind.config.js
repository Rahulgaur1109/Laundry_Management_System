import typography from '@tailwindcss/typography'

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      borderRadius: {
        md: '8px',
        lg: '12px',
      },
      colors: {
        brand: {
          500: '#6366f1',
        },
        success: {
          500: '#14b8a6',
        },
      },
      gridTemplateColumns: {
        24: 'repeat(24, minmax(0, 1fr))',
      },
    },
  },
  plugins: [typography],
}

