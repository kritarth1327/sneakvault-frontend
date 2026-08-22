/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Industrial Luxury Palette
        surface: {
          DEFAULT: '#141313',
          dim: '#141313',
          bright: '#3a3939',
          lowest: '#0e0e0e',
          low: '#1c1b1b',
          container: '#201f1f',
          'container-high': '#2a2a2a',
          'container-highest': '#353434',
        },
        on: {
          surface: '#e5e2e1',
          'surface-variant': '#c4c7c8',
          background: '#e5e2e1',
          primary: '#2f3131',
          secondary: '#303030',
          'secondary-container': '#b7b5b4',
        },
        inverse: {
          surface: '#e5e2e1',
          'on-surface': '#313030',
          primary: '#5d5f5f',
        },
        outline: {
          DEFAULT: '#8e9192',
          variant: '#444748',
        },
        primary: {
          DEFAULT: '#ffffff',
          container: '#e2e2e2',
          fixed: '#e2e2e2',
          'fixed-dim': '#c6c6c7',
        },
        secondary: {
          DEFAULT: '#c8c6c5',
          container: '#474746',
          fixed: '#e5e2e1',
          'fixed-dim': '#c8c6c5',
        },
        error: {
          DEFAULT: '#ffb4ab',
          container: '#93000a',
        },
        'on-error': {
          DEFAULT: '#690005',
          container: '#ffdad6',
        },
      },
      fontFamily: {
        sans: ['Hanken Grotesk', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['64px', { lineHeight: '72px', fontWeight: '700', letterSpacing: '-0.02em' }],
        'display-lg-mobile': ['40px', { lineHeight: '48px', fontWeight: '700', letterSpacing: '-0.02em' }],
        'headline-lg': ['32px', { lineHeight: '40px', fontWeight: '600', letterSpacing: '-0.01em' }],
        'headline-md': ['24px', { lineHeight: '32px', fontWeight: '600', letterSpacing: '-0.01em' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400', letterSpacing: '0em' }],
        'body-md': ['16px', { lineHeight: '24px', fontWeight: '400', letterSpacing: '0em' }],
        'label-lg': ['14px', { lineHeight: '20px', fontWeight: '600', letterSpacing: '0.05em' }],
        'label-sm': ['12px', { lineHeight: '16px', fontWeight: '500', letterSpacing: '0.08em' }],
      },
      spacing: {
        'gutter': '32px',
        'margin-desktop': '80px',
        'margin-tablet': '40px',
        'margin-mobile': '24px',
        'stack-xs': '8px',
        'stack-sm': '16px',
        'stack-md': '32px',
        'stack-lg': '64px',
      },
      borderRadius: {
        sm: '0.125rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
      },
      backgroundImage: {
        'spotlight': 'radial-gradient(circle at center, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%)',
      },
      boxShadow: {
        'soft': '0 64px 64px rgba(0, 0, 0, 0.15)',
        'inner-glow': 'inset 0 0 32px rgba(255, 255, 255, 0.08)',
      },
      animation: {
        'pulse-soft': 'pulse-soft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan-line': 'scan-line 2s linear infinite',
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        'scan-line': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
      },
    },
  },
  plugins: [],
}
