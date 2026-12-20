/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "coran-bg": "#FFFFFF",
        "coran-light": "#E8F4FD",
        "coran-mid": "#BFE3F9",
        "coran-accent": "#5BB5F0",
        "coran-dark": "#0B5FA5",
        "coran-text": "#0A3D62",
      },
      fontFamily: {
        arabic: ["Amiri Quran", "Amiri", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
