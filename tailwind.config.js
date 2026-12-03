/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        verte: {
          cream: '#FAF5EE',
          'cream-deep': '#F2E9DC',
          'cream-border': '#E4DACB',
          forest: '#23613F',
          'forest-deep': '#1A4B30',
          'forest-ink': '#1B3224',
          emerald: '#4FBE74',
          'emerald-hover': '#3FA963',
          sage: '#D9EAD3',
          'sage-soft': '#EBF4E8',
          muted: '#576B5E',
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '14px',
        '2xl': '18px',
      },
    },
  },
  plugins: [],
};
