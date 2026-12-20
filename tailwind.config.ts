import type { Config } from "tailwindcss";

/**
 * Brand palette is sampled from the Match 'n Move logo:
 * navy wordmark, orange/amber box, teal-green arrow and a supporting blue.
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-brand)",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Arial",
          "sans-serif",
        ],
      },
      colors: {
        ink: {
          DEFAULT: "#0b2556",
          900: "#071a3d",
          800: "#0b2556",
          700: "#173a78",
        },
        brand: {
          orange: "#f39a12",
          orangeDeep: "#d97f00",
          teal: "#1f9e8f",
          tealDeep: "#13786c",
          blue: "#1656a6",
          sky: "#e8f1fb",
          cream: "#fff8ec",
        },
        slateBlue: "#435766",
        accentOrange: "#de7a3a",
        brandOrange: "#de7a3a",
        brandBlue: "#1656a6",
      },
      boxShadow: {
        lift: "0 24px 60px -32px rgba(11, 37, 86, 0.45)",
        soft: "0 12px 32px -20px rgba(11, 37, 86, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
