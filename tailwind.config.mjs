/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        // Navy-based color palette
        ink: {
          DEFAULT: 'rgb(var(--ink-rgb, 241 245 249) / <alpha-value>)',
          2: 'rgb(var(--ink-2-rgb, 226 232 240) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(var(--muted-rgb, 148 163 184) / <alpha-value>)',
          2: 'rgb(var(--muted-2-rgb, 100 116 139) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent-rgb, 77 168 201) / <alpha-value>)',
          2: 'rgb(var(--accent-2-rgb, 79 182 165) / <alpha-value>)',
          warm: '#ff6f5b',     // Coral/warm accent
        },
        surface: {
          DEFAULT: 'rgb(var(--surface-rgb, 15 23 42) / <alpha-value>)',
          card: 'rgb(var(--surface-card-rgb, 30 41 59) / <alpha-value>)',
        },
        line: {
          DEFAULT: 'rgb(var(--line-rgb, 51 65 85) / <alpha-value>)',
          2: 'rgb(var(--line-2-rgb, 71 85 105) / <alpha-value>)',
        },
        // Semantic background colors (flattened for opacity support)
        'navy-deep': 'rgb(var(--surface-rgb, 11 37 69) / <alpha-value>)',
        'navy-dark': 'rgb(var(--surface-rgb, 15 23 42) / <alpha-value>)',
        'navy-card': 'rgb(var(--surface-card-rgb, 30 41 59) / <alpha-value>)',
        'navy-highlight': 'rgb(var(--surface-rgb, 30 58 95) / <alpha-value>)',
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Arial',
          'sans-serif',
        ],
        mono: [
          'IBM Plex Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
      fontSize: {
        // Fluid typography
        'fluid-xs': 'clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem)',
        'fluid-sm': 'clamp(0.875rem, 0.8rem + 0.375vw, 1rem)',
        'fluid-base': 'clamp(1rem, 0.9rem + 0.5vw, 1.125rem)',
        'fluid-lg': 'clamp(1.125rem, 1rem + 0.625vw, 1.25rem)',
        'fluid-xl': 'clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem)',
        'fluid-2xl': 'clamp(1.5rem, 1.3rem + 1vw, 2rem)',
        'fluid-3xl': 'clamp(1.875rem, 1.5rem + 1.875vw, 2.5rem)',
        'fluid-4xl': 'clamp(2.25rem, 1.75rem + 2.5vw, 3rem)',
        'fluid-5xl': 'clamp(2.75rem, 2rem + 3.75vw, 3.75rem)',
      },
      spacing: {
        's-1': '0.5rem',    // 8px
        's0': '0.75rem',    // 12px
        's1': '1.125rem',   // 18px
        's2': '1.5rem',     // 24px
        's3': '2rem',       // 32px
        's4': 'clamp(3rem, 8vw, 4.5rem)',      // 48-72px
        's5': 'clamp(4.5rem, 10vw, 6rem)',     // 72-96px
        'edge': 'clamp(1.125rem, 5vw, 3rem)',  // 18-48px
      },
      borderRadius: {
        DEFAULT: '1rem',    // 16px
        lg: '1.375rem',     // 22px
      },
      boxShadow: {
        DEFAULT: '0 6px 16px rgba(0, 0, 0, 0.2)',
        lg: '0 18px 42px rgba(0, 0, 0, 0.3)',
        glow: '0 0 20px rgba(56, 189, 248, 0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'fade-up': 'fadeUp 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.6s ease-out forwards',
        'bounce-subtle': 'bounceSubtle 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        bounceSubtle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
};
