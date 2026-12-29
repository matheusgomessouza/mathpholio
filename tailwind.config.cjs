/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/components/**/*.{jsx,tsx}", "./src/app/**/*.{jsx,tsx}"],
  // The prototype relies on browser defaults (list bullets, button and heading styles), which preflight erases.
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      fontFamily: {
        display: "var(--font-display)",
        sans: "var(--font-sans)",
        mono: "var(--font-mono)",
      },
      colors: {
        bg: "var(--bg)",
        panel: "var(--panel)",
        line: "var(--line)",
        ink: "var(--ink)",
        mute: "var(--mute)",
        accent1: "var(--a1)",
        accent2: "var(--a2)",
        accent3: "var(--a3)",
      },
    },
  },
  plugins: [require("prettier-plugin-tailwindcss")],
};
