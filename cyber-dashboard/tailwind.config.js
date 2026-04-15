/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        green: {
          DEFAULT: '#00c853',
          dark: '#009624',
          light: '#33d375',
          glow: 'rgba(0,200,83,0.4)',
          dim: 'rgba(0,200,83,0.12)',
        },
        white: {
          DEFAULT: '#ffffff',
          2: '#f8faf8',
          3: '#f0f5f0',
        },
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        mono: ['"Share Tech Mono"', 'monospace'],
        rajdhani: ['Rajdhani', 'sans-serif'],
      },
      animation: {
        'pulse-green': 'pulseGreen 2s ease-in-out infinite',
        'scan': 'scan 4s linear infinite',
        'blink': 'blink 1.5s ease-in-out infinite',
        'flicker': 'flicker 4s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        pulseGreen: {
          '0%,100%': { boxShadow: '0 0 10px rgba(0,200,83,0.3)' },
          '50%': { boxShadow: '0 0 30px rgba(0,200,83,0.8), 0 0 60px rgba(0,200,83,0.3)' },
        },
        scan: { to: { left: '200%' } },
        blink: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.2 } },
        flicker: {
          '0%,90%,94%,98%,100%': { opacity: 1 },
          '92%,96%': { opacity: 0.4 },
        },
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
    },
  },
  plugins: [],
};