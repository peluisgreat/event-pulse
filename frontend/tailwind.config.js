/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0F1420",
        surface: "#151B2B",
        card: "#1B2333",
        line: "#2A3346",
        brand: {
          50: "#EEF4FF",
          100: "#DCE8FF",
          300: "#93B4FF",
          500: "#4C7DFF",
          600: "#3560E6",
          700: "#2848B8",
        },
        pulse: {
          400: "#3FE0C5",
          500: "#1FCBB0",
        },
        amber: {
          400: "#F5B84C",
        },
        coral: {
          400: "#FF6B6B",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        sans: ["'Inter'", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(76,125,255,0.25), 0 8px 30px rgba(76,125,255,0.15)",
        card: "0 4px 24px rgba(0,0,0,0.25)",
      },
      backgroundImage: {
        "grid-fade":
          "radial-gradient(circle at top, rgba(76,125,255,0.15), transparent 60%)",
      },
    },
  },
  plugins: [],
};
