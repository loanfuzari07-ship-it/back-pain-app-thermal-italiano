/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1F4D3D",
          light: "#3E7A5F",
          dark: "#12332A",
        },
        progress: {
          light: "#9CCB9C",
          mid: "#D9B15C",
          hot: "#E8834B",
        },
        sand: {
          50: "#FBF8F2",
          100: "#F5EFE2",
          200: "#EEE3CD",
        },
        ink: {
          DEFAULT: "#33312C",
          soft: "#6B6558",
        },
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 20px rgba(31, 77, 61, 0.08)",
        card: "0 2px 12px rgba(51, 49, 44, 0.06)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
}
