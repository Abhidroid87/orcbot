/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0a0a0a",
        foreground: "#ededed",
        card: "#141414",
        "card-foreground": "#ffffff",
        primary: "#3b82f6",
        "primary-foreground": "#ffffff",
        accent: "#22c55e",
      },
    },
  },
  plugins: [],
}
