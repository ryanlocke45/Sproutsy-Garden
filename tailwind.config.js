/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        leaf: Object.fromEntries(
          [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((n) => [n, `var(--leaf-${n})`]),
        ),
        cream: 'var(--cream)',
        paper: 'var(--paper)',
        earth: 'var(--earth)',
        clay: 'var(--clay)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        attention: 'var(--attention)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        pill: 'var(--radius-pill)',
      },
      fontFamily: {
        display: ['Fraunces Variable', 'Georgia', 'serif'],
        sans: ['Figtree Variable', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        display: ['2.125rem', { lineHeight: '2.5rem' }],
        title: ['1.75rem', { lineHeight: '2.125rem' }],
        heading: ['1.3125rem', { lineHeight: '1.75rem' }],
        name: ['1.1875rem', { lineHeight: '1.5rem' }],
        body: ['1.0625rem', { lineHeight: '1.5rem' }],
        small: ['0.9375rem', { lineHeight: '1.3125rem' }],
        caption: ['0.8125rem', { lineHeight: '1.125rem' }],
        tab: ['0.75rem', { lineHeight: '1rem' }],
      },
    },
  },
  plugins: [],
};
