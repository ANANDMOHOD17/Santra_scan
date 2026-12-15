/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--color-paper) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        chalk: "rgb(var(--color-chalk) / <alpha-value>)",
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)",
        soil: "#6B4A2F",
        orange: {
          DEFAULT: "#F97316",
          deep: "#EA580C",
          mango: "#FDBA74",
        },
        leaf: {
          DEFAULT: "#14532D",
          fresh: "#22C55E",
          forest: "#0B331B",
        },
        verdict: {
          good: "#14532D",
          goodBg: "#E6F4EA",
          check: "#B45309",
          checkBg: "#FEF3C7",
          reject: "#B91C1C",
          rejectBg: "#FEE2E2",
        }
      },
      fontFamily: {
        serif: ["'Fraunces'", "'Noto Serif Devanagari'", "Georgia", "serif"],
        sans: ["'Noto Sans'", "'Noto Sans Devanagari'", "system-ui", "sans-serif"],
        handwriting: ["'Kalam'", "cursive"],
      },
      boxShadow: {
        'paper': '0 2px 10px -2px rgba(20, 83, 45, 0.08), 0 1px 3px rgba(31, 41, 55, 0.05)',
        'paper-lg': '0 8px 24px -4px rgba(20, 83, 45, 0.12), 0 2px 6px rgba(31, 41, 55, 0.06)',
        'glass': '0 8px 32px 0 rgba(20, 83, 45, 0.14)',
      }
    },
  },
  plugins: [],
}
