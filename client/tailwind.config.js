/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        emerald: {
          50: '#f8f6f0',
          100: '#eee6d4',
          200: '#ddd0aa',
          300: '#c7b47e',
          400: '#ad965d',
          500: '#927a49',
          600: '#77633c',
          700: '#5d4e33',
          800: '#403b2e',
          900: '#2b302a',
          950: '#1b251f'
        },
        cream: {
          50: '#FFFFFF',
          100: '#F7F8FA',
          200: '#E7EAF0',
          300: '#D8DEE8'
        },
        ink: {
          DEFAULT: '#1F2937',
          muted: '#667085',
          faint: '#98A2B3'
        },
        olive: {
          DEFAULT: '#2F5D50',
          light: '#3F7465',
          dark: '#24483E'
        },
        terracotta: {
          DEFAULT: '#B85C38',
          light: '#D4785A',
          muted: '#E8C4B4'
        },
        status: {
          available: '#4A5D4E',
          occupied: '#B85C38',
          cleaning: '#C4A035',
          maintenance: '#78716C',
          dirty: '#9A3412',
          clean: '#4A5D4E'
        }
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif']
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(49, 42, 30, 0.045)',
        card: '0 3px 12px rgba(49, 42, 30, 0.055)'
      }
    }
  },
  plugins: []
};
