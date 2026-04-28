/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        tt: {
          red: '#FE2C55',
          cyan: '#25F4EE',
          // dark (video/map views)
          dark: '#0a0a0a',
          card: '#161616',
          surface: '#1c1c1c',
          border: '#2a2a2a',
          // light (Local grid view)
          bg: '#ffffff',
          bgGray: '#f8f8f8',
          text: '#161823',
          sub: '#86878b',
          divider: '#e8e8e8',
          // neon (map)
          neon: '#00d4ff',
          pulse: '#ff3860',
        },
      },
      animation: {
        'ping-slow': 'ping 2s cubic-bezier(0,0,0.2,1) infinite',
        float: 'float 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
}
