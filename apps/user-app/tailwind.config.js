/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f5f3fb", 100: "#ebe7f6", 200: "#d8d0ee", 300: "#bbade0",
          400: "#9a85cd", 500: "#7f66ba", 600: "#6a51a6", 700: "#58428b",
          800: "#473672", 900: "#31254f"
        }
      },
      boxShadow: {
        card: "0 1px 2px rgb(15 23 42 / 0.04), 0 8px 24px -12px rgb(15 23 42 / 0.10)"
      }
    },
  },
  plugins: [],
}
