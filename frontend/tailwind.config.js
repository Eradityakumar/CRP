/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Azure Blue Luxury Research & Innovation Identity
        midnight: {
          DEFAULT: '#073B70',
          elevated: '#084888',
          deep: '#042447',
        },
        sapphire: {
          DEFAULT: '#0068BE',
          deep: '#05305E',
          card: '#084684',
          soft: '#0E79D4',
        },
        royal: {
          DEFAULT: '#0068BE',
          dark: '#073B70',
          light: '#279AF1',
        },
        electric: {
          DEFAULT: '#279AF1',
          glow: '#9DD8FF',
          dark: '#0068BE',
        },
        prism: {
          DEFAULT: '#0068BE',
          glow: '#279AF1',
          dark: '#073B70',
        },
        platinum: {
          DEFAULT: '#9DD8FF',
          muted: '#5D8FB8',
          light: '#CFEBFD',
        },
        ice: {
          DEFAULT: '#F0F9FF',
          card: '#FFFFFF',
          alt: '#E1F3FF',
          border: '#BCE2FB',
        },

        // Semantic compatibility mappings across public subpages & Admin portal
        navy: {
          DEFAULT: '#073B70',
          dark: '#042447',
          light: '#0068BE',
        },
        teal: {
          DEFAULT: '#0068BE',
          dark: '#073B70',
          light: '#9DD8FF',
        },
        gold: {
          DEFAULT: '#279AF1',
          dark: '#0068BE',
          light: '#9DD8FF',
        },
        forest: {
          DEFAULT: '#073B70',
          secondary: '#0068BE',
          deep: '#042447',
        },
        ivory: {
          DEFAULT: '#F0F9FF',
          card: '#FFFFFF',
          alt: '#E1F3FF',
        },
        sage: {
          DEFAULT: '#E0F2FE',
          border: '#BCE2FB',
        },
        champagne: {
          DEFAULT: '#9DD8FF',
          dark: '#0068BE',
          light: '#CFEBFD',
        },
        emerald: {
          muted: '#0068BE',
          deep: '#073B70',
          soft: '#279AF1',
        },
        surface: {
          DEFAULT: '#F0F9FF',
          card: '#FFFFFF',
          alt: '#E1F3FF',
          blue: '#E0F2FE',
        },
        ink: {
          DEFAULT: '#073B70',
          muted: '#2E5B88',
        },
        hairline: '#BCE2FB',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Manrope"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 8px 28px rgba(7, 59, 112, 0.08), 0 1px 4px rgba(0, 104, 190, 0.1)',
        'editorial-lg': '0 22px 54px rgba(4, 36, 71, 0.42), 0 0 0 1px rgba(157, 216, 255, 0.24)',
        'electric-glow': '0 0 38px rgba(39, 154, 241, 0.3), 0 12px 32px rgba(7, 59, 112, 0.42)',
      },
    },
  },
  plugins: [],
};
