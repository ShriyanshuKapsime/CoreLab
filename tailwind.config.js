/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'xs': '420px',
      },
      colors: {
        background: '#111827',
        canvas: '#111827',
        tech: {
          surface: '#1F2937',      // Palette 1: #1F2937 (Dark slate gray / charcoal)
          elevated: '#3A4553',     // Palette 2: #3A4553 (Cool deep slate navy)
          border: '#4B5563',       // Palette 3: #4B5563 (Neutral slate 600)
          muted: '#6B7280',        // Palette 4: #6B7280 (Muted cool gray 500)
          light: '#F9FAFB',        // Palette 5: #F9FAFB (Crisp off-white / light 50)
        },
        surface: {
          DEFAULT: '#1F2937',
          subtle: '#263342',
          muted: '#3A4553',
        },
        slate: {
          850: '#151e2e',
          950: '#090d16',
        },
        mint: {
          DEFAULT: '#34D399',
          accent: '#10B981',
          pill: '#064E3B',
          glow: 'rgba(52, 211, 153, 0.25)',
        },
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        accent: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          500: '#14b8a6',
          600: '#0d9488',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.04), 0 1px 3px 0 rgba(0, 0, 0, 0.02)',
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
        'elevated': '0 4px 6px -1px rgba(0, 0, 0, 0.06), 0 2px 4px -2px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}
