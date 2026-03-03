/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1A4F95", // Blue
        secondary: "#D12B2B", // Red
      },
      fontFamily: {
        sans: ['"Inter"', 'sans-serif'], // Fallback if Google Sans not loaded
      }
    },
  },
  plugins: [],
}

