/** @type {import('tailwindcss').Config} */
// Paleta "Voltio": azul eléctrico + cian + violeta, con ámbar como acento.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#2E5BFF', // azul eléctrico (principal)
          light: '#5B8CFF',   // hover / texto sobre fondo oscuro
        },
        cyan: '#00D1FF',
        violet: '#8B5CF6',
        accent: '#FFB224',    // ámbar
        success: '#2EE6A6',
        danger: '#FF4D6A',
        base: '#060A1F',      // fondo azul noche
        surface: '#0D1433',
        elevated: '#152050',
        line: '#22306E',
        ink: '#EEF2FF',
        muted: '#9AA6D1',
      },
      fontFamily: {
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 8px 28px -8px rgba(46, 91, 255, 0.65)',
        'glow-lg': '0 16px 40px -10px rgba(46, 91, 255, 0.8)',
        'glow-cyan': '0 0 24px -4px rgba(0, 209, 255, 0.55)',
        card: '0 20px 44px -20px rgba(46, 91, 255, 0.55)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '50%': { transform: 'translate(20px, -24px)' },
        },
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'pop': {
          '0%': { transform: 'scale(0.6)' },
          '60%': { transform: 'scale(1.15)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards',
        'fade-in': 'fade-in 0.3s ease-out backwards',
        'scale-in': 'scale-in 0.25s cubic-bezier(0.22, 1, 0.36, 1) backwards',
        float: 'float 14s ease-in-out infinite',
        'float-slow': 'float 20s ease-in-out infinite reverse',
        'gradient-x': 'gradient-x 6s ease infinite',
        pop: 'pop 0.35s ease-out',
      },
    },
  },
  plugins: [],
}
