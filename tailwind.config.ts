import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        party: {
          pink: '#E91E8C',
          'pink-light': '#F48FB1',
          'pink-dark': '#C2185B',
          'pink-50': '#FCE4F2',
          'pink-100': '#F9C9E5',
          blue: '#1E88E5',
          'blue-light': '#64B5F6',
          'blue-dark': '#1565C0',
          'blue-50': '#E3F2FD',
          yellow: '#FFC107',
          'yellow-light': '#FFE082',
          'yellow-dark': '#FF8F00',
          purple: '#9C27B0',
          'purple-light': '#CE93D8',
          green: '#4CAF50',
          orange: '#FF5722',
          red: '#F44336',
          teal: '#009688',
        },
        primary: {
          DEFAULT: '#E91E8C',
          50: '#FCE4F2',
          100: '#F9C9E5',
          200: '#F493CB',
          300: '#EF5DB1',
          400: '#EA2797',
          500: '#E91E8C',
          600: '#C4187A',
          700: '#9F1262',
          800: '#7A0D4A',
          900: '#550832',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#1E88E5',
          50: '#E3F2FD',
          500: '#1E88E5',
          600: '#1976D2',
          700: '#1565C0',
          foreground: '#FFFFFF',
        },
        accent: {
          DEFAULT: '#FFC107',
          foreground: '#1A1A1A',
        },
      },
      fontFamily: {
        sans: ['Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        card: '0 2px 8px rgba(0,0,0,0.08), 0 0 1px rgba(0,0,0,0.05)',
        'card-hover': '0 8px 24px rgba(0,0,0,0.12), 0 0 1px rgba(0,0,0,0.05)',
        'party': '0 4px 20px rgba(233, 30, 140, 0.25)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'bounce-soft': 'bounceSoft 0.6s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
