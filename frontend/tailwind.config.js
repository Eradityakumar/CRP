/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Mocha & Champagne Quiet-Luxury Identity
        midnight: {
          DEFAULT: '#241C18',
          elevated: '#2E231E',
        },
        mocha: {
          DEFAULT: '#241C18',
          deep: '#191310',
          card: '#2D231E',
        },
        espresso: {
          DEFAULT: '#604536',
          light: '#7A5B49',
        },
        amethyst: {
          DEFAULT: '#604536',
          deep: '#2E231E',
          card: '#2D231E',
          soft: '#7A5B49',
        },
        sapphire: {
          DEFAULT: '#604536',
          deep: '#2A201B',
          card: '#2D231E',
          soft: '#7A5B49',
        },
        electric: {
          DEFAULT: '#C5A572',
          glow: '#DECDB9',
          dark: '#604536',
        },
        prism: {
          DEFAULT: '#A78B71',
          glow: '#DECDB9',
          dark: '#604536',
        },
        platinum: {
          DEFAULT: '#DECDB9',
          muted: '#A78B71',
          light: '#F1E6D8',
        },
        ice: {
          DEFAULT: '#FAF6EF',
          card: '#FFFFFF',
          alt: '#F2EAE0',
          border: '#E2D5C5',
        },

        // Semantic aliases across public subpages & Admin portal
        forest: {
          DEFAULT: '#241C18',
          secondary: '#604536',
          deep: '#191310',
        },
        ivory: {
          DEFAULT: '#FAF6EF',
          card: '#FFFFFF',
          alt: '#F2EAE0',
        },
        sage: {
          DEFAULT: '#EFE6D9',
          border: '#E2D5C5',
        },
        champagne: {
          DEFAULT: '#DECDB9',
          dark: '#604536',
          light: '#F4EAE0',
        },
        emerald: {
          muted: '#604536',
          deep: '#241C18',
          soft: '#C5A572',
        },
        navy: {
          DEFAULT: '#241C18',
          dark: '#191310',
          light: '#604536',
        },
        teal: {
          DEFAULT: '#A78B71',
          dark: '#604536',
          light: '#DECDB9',
        },
        gold: {
          DEFAULT: '#C5A572',
          dark: '#604536',
          light: '#DECDB9',
        },
        surface: {
          DEFAULT: '#FAF6EF',
          card: '#FFFFFF',
          alt: '#F2EAE0',
          blue: '#EFE6D9',
        },
        ink: {
          DEFAULT: '#241C18',
          muted: '#604536',
        },
        hairline: '#E2D5C5',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Manrope"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 6px 26px rgba(36, 28, 24, 0.06), 0 1px 4px rgba(96, 69, 54, 0.08)',
        'editorial-lg': '0 22px 54px rgba(25, 19, 16, 0.34), 0 0 0 1px rgba(222, 205, 185, 0.18)',
        'electric-glow': '0 0 36px rgba(197, 165, 114, 0.28), 0 12px 32px rgba(36, 28, 24, 0.32)',
      },
    },
  },
  plugins: [],
};
