/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sda: {
          mist: "#F0F9FF",
          aqua: "#ECFEFF",
          mint: "#F0FDFA",
          teal: "#0D9488",
          deep: "#134E4A",
          cyan: "#06B6D4",
          sky: "#0284C7",
          gold: "#F59E0B",
        },
        pupr: {
          dark: "#0F766E",
          navy: "#0D9488",
          blue: "#0284C7",
          gold: "#F59E0B",
          accent: "#06B6D4",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["Fira Code", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};