/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ground: "#141312", raised: "#1e1c1a", lifted: "#2a2724", edge: "#3a3632",
        ink: "#f3efe8", muted: "#aaa297", accent: "#e9a468", beige: "#dccbb2", danger: "#e58672", ok: "#a9bf8f",
      },
      fontFamily: { sans: ["Archivo Variable", "system-ui", "sans-serif"] },
      transitionTimingFunction: { out: "cubic-bezier(.16,1,.3,1)" },
    },
  },
  plugins: [],
};
