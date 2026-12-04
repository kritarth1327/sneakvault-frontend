/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Luxury Monochrome / High-End Streetwear Palette
        surface: {
          DEFAULT: '#0d0d0d',
          dim: '#0a0a0a',
          bright: '#262626',
          lowest: '#050505',
          low: '#121212',
          container: '#181818',
          'container-high': '#222222',
          'container-highest': '#2c2c2c',
        },
        on: {
          surface: '#f5f5f5',
          'surface-variant': '#a3a3a3',
          background: '#f5f5f5',
          primary: '#0a0a0a',
          secondary: '#1f1f1f',
        },
        outline: {
          DEFAULT: '#525252',
          variant: '#262626',
        },
        primary: {
          DEFAULT: '#ffffff',
          container: '#e5e5e5',
        },
        secondary: {
          DEFAULT: '#d4d4d4',
          container: '#2a2a2a',
        },
        accent: {
          DEFAULT: '#E85D2A',
          subtle: '#B84A27',
        },
        error: {
          DEFAULT: '#f87171',
          container: '#450a0a',
        },
      },
      fontFamily: {
        sans: ['Hanken Grotesk', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        'display-lg': ['64px', { lineHeight: '72px', fontWeight: '700', letterSpacing: '-0.03em' }],
        'display-lg-mobile': ['36px', { lineHeight: '44px', fontWeight: '700', letterSpacing: '-0.02em' }],
        'display-xl': ['96px', { lineHeight: '96px', fontWeight: '800', letterSpacing: '-0.04em' }],
        'display-xl-mobile': ['48px', { lineHeight: '52px', fontWeight: '800', letterSpacing: '-0.03em' }],
        'headline-lg': ['32px', { lineHeight: '40px', fontWeight: '600', letterSpacing: '-0.02em' }],
        'headline-md': ['24px', { lineHeight: '32px', fontWeight: '600', letterSpacing: '-0.01em' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', fontWeight: '600', letterSpacing: '0.05em' }],
        'label-sm': ['12px', { lineHeight: '16px', fontWeight: '500', letterSpacing: '0.06em' }],
      },
      backgroundImage: {
        'spotlight': 'radial-gradient(circle at center, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 70%)',
        'hero-radial': 'radial-gradient(ellipse 50% 55% at 72% 45%, rgba(232,93,42,0.12) 0%, transparent 72%)',
      },
      boxShadow: {
        'glow-white': '0 0 25px rgba(255, 255, 255, 0.12), 0 0 50px rgba(255, 255, 255, 0.04)',
        'glow-sm': '0 0 15px rgba(255, 255, 255, 0.08)',
      },
    },
  },
  plugins: [],
}
