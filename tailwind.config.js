/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          950: '#020617',
          900: '#030b1c',
          800: '#061632',
          700: '#0a2148',
          600: '#10336b',
        },
        cyan: {
          glow: '#22d3ee',
        },
      },
      fontFamily: {
        display: ['"Orbitron"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['"Rajdhani"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-ring': 'pulseRing 3s ease-out infinite',
        'pulse-ring-slow': 'pulseRing 3s ease-out 1.2s infinite',
        'spin-slow': 'spin 14s linear infinite',
        'spin-reverse': 'spinReverse 22s linear infinite',
        'core-breathe': 'coreBreathe 3.2s ease-in-out infinite',
        'scan-line': 'scanLine 5s linear infinite',
        'fade-up': 'fadeUp 0.45s ease-out both',
        'slide-in': 'slideIn 0.3s ease-out both',
      },
      keyframes: {
        pulseRing: {
          '0%': { transform: 'scale(0.6)', opacity: '0.9' },
          '100%': { transform: 'scale(2.1)', opacity: '0' },
        },
        spinReverse: {
          from: { transform: 'rotate(360deg)' },
          to: { transform: 'rotate(0deg)' },
        },
        coreBreathe: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.85' },
          '50%': { transform: 'scale(1.12)', opacity: '1' },
        },
        scanLine: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          from: { transform: 'translateX(-100%)' },
          to: { transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
