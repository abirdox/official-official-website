/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // CryptDox flat-UI brand palette.
        brand: {
          protoss: '#00a8ff',
          vanadyl: '#0097e6',
          seabrook: '#487eb0',
          naval: '#40739e',
          mazarine: '#273c75',
          pico: '#192a56',
          periwinkle: '#9c88ff',
          purple: '#8c7ae6',
          yellow: '#fbc531',
          'yellow-dark': '#e1b12c',
          green: '#4cd137',
          'green-dark': '#44bd32',
          red: '#e84118',
          'red-dark': '#c23616',
          lynx: '#f5f6fa',
          silver: '#dcdde1',
          slate: '#7f8fa6',
          'slate-dark': '#718093',
          blueberry: '#353b48',
          electromagnetic: '#2f3640',
        },
        // Deep navy dark-mode surfaces (from pico void / mazarine), not black.
        night: {
          400: '#8a97b8',
          500: '#3a4f8c',
          600: '#273c75',
          700: '#1b2754',
          800: '#131d40',
          850: '#0f1733',
          900: '#0b1228',
          950: '#070b1a',
        },
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(90deg, #00a8ff 0%, #9c88ff 100%)',
        'brand-gradient-br': 'linear-gradient(135deg, #00a8ff 0%, #8c7ae6 100%)',
        // Deepened protoss -> periwinkle: keeps white text AA-readable (buttons, light-mode gradient text).
        'brand-gradient-deep': 'linear-gradient(90deg, #0079c9 0%, #3f6fe0 50%, #6c5ce7 100%)',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(0,168,255,0.22), 0 14px 40px -12px rgba(0,168,255,0.38), 0 0 70px -25px rgba(156,136,255,0.55)',
        'glow-sm': '0 8px 24px -8px rgba(0,168,255,0.5)',
        glass: 'inset 0 1px 0 0 rgba(255,255,255,0.06), 0 10px 30px -15px rgba(0,0,0,0.6)',
      },
      keyframes: {
        aurora: {
          '0%, 100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '33%': { transform: 'translate3d(8%,-10%,0) scale(1.12)' },
          '66%': { transform: 'translate3d(-8%,8%,0) scale(0.92)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-150%) skewX(-20deg)' },
          '55%, 100%': { transform: 'translateX(250%) skewX(-20deg)' },
        },
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        aurora: 'aurora 22s ease-in-out infinite',
        'aurora-slow': 'aurora 30s ease-in-out infinite reverse',
        float: 'float 7s ease-in-out infinite',
        shimmer: 'shimmer 3.5s ease-in-out infinite',
        'gradient-x': 'gradient-x 6s ease infinite',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
