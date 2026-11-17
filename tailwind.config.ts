import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        poppins: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        // Brand palette — premium fashion
        brand: {
          50:  '#fdf8f0',
          100: '#faefd8',
          200: '#f4dcac',
          300: '#ecc476',
          400: '#e4a93c',
          500: '#d4891a',  // gold accent
          600: '#b86d10',
          700: '#93530e',
          800: '#774212',
          900: '#623714',
          950: '#381b06',
        },
        charcoal: {
          50:  '#f6f6f6',
          100: '#e7e7e7',
          200: '#d1d1d1',
          300: '#b0b0b0',
          400: '#888888',
          500: '#6d6d6d',
          600: '#5d5d5d',
          700: '#4f4f4f',
          800: '#454545',
          900: '#3d3d3d',
          950: '#1a1a1a',  // deep charcoal
        },
        cream: {
          50:  '#fffdf7',
          100: '#fdf8ed',
          200: '#faf0d5',
          300: '#f5e3b0',
          400: '#eed185',
          500: '#e5bc58',
        },
        // Keep blue for dashboard/utility contexts
        blue: {
          400: '#2589FE',
          500: '#0070F3',
          600: '#2F6FEB',
        },
      },
      backgroundImage: {
        'gradient-gold': 'linear-gradient(135deg, #d4891a 0%, #e4a93c 50%, #d4891a 100%)',
        'gradient-dark': 'linear-gradient(135deg, #1a1a1a 0%, #3d3d3d 100%)',
        'gradient-hero': 'linear-gradient(to bottom, rgba(26,26,26,0.15) 0%, rgba(26,26,26,0.5) 60%, rgba(26,26,26,0.85) 100%)',
        'gradient-card': 'linear-gradient(to top, rgba(26,26,26,0.95) 0%, rgba(26,26,26,0.5) 50%, transparent 100%)',
      },
      boxShadow: {
        'gold':   '0 4px 20px rgba(212, 137, 26, 0.3)',
        'gold-lg':'0 8px 40px rgba(212, 137, 26, 0.4)',
        'lift':   '0 8px 30px rgba(26, 26, 26, 0.12)',
        'lift-lg':'0 20px 60px rgba(26, 26, 26, 0.18)',
        'card':   '0 2px 12px rgba(26, 26, 26, 0.08)',
        'card-hover': '0 12px 40px rgba(26, 26, 26, 0.16)',
        'inset-gold': 'inset 0 0 0 2px #d4891a',
      },
      transitionTimingFunction: {
        'smooth': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        'expo-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      transitionDuration: {
        '400': '400ms',
        '600': '600ms',
        '800': '800ms',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'fade-up': {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        marquee: {
          '0%':   { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'scale-in': {
          '0%':   { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-down': {
          '0%':   { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-gold': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(212, 137, 26, 0.4)' },
          '50%':       { boxShadow: '0 0 0 10px rgba(212, 137, 26, 0)' },
        },
      },
      animation: {
        'fade-up':    'fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in':    'fade-in 0.4s ease both',
        'marquee':    'marquee 30s linear infinite',
        'scale-in':   'scale-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
        'slide-down': 'slide-down 0.3s cubic-bezier(0.16, 1, 0.3, 1) both',
        'pulse-gold': 'pulse-gold 2s ease-in-out infinite',
      },
      gridTemplateColumns: {
        '13': 'repeat(13, minmax(0, 1fr))',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
    },
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/typography')],
};

export default config;
