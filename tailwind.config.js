/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body:    ["'DM Sans'", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        brand: {
          50:  "#edfff7",
          100: "#d5ffee",
          200: "#aeffde",
          300: "#70ffc4",
          400: "#2bffa3",
          500: "#00e87f",
          600: "#00c064",
          700: "#009650",
          800: "#057542",
          900: "#065f38",
        },
        dark: {
          900: "#050810",
          800: "#090d1a",
          700: "#0e1424",
          600: "#151c30",
          500: "#1e273d",
          400: "#2a3550",
        },
      },
      animation: {
        "pulse-slow":  "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "spin-slow":   "spin 3s linear infinite",
        "float":       "float 6s ease-in-out infinite",
        "glow":        "glow 2s ease-in-out infinite alternate",
        "slide-up":    "slideUp 0.5s ease-out",
        "fade-in":     "fadeIn 0.4s ease-out",
        "bounce-in":   "bounceIn 0.6s cubic-bezier(0.36,0.07,0.19,0.97)",
        "confetti":    "confetti 1s ease-out forwards",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-12px)" },
        },
        glow: {
          "0%":   { boxShadow: "0 0 5px #00e87f33,  0 0 20px #00e87f11" },
          "100%": { boxShadow: "0 0 20px #00e87f66, 0 0 60px #00e87f22" },
        },
        slideUp: {
          "0%":   { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: 0 },
          "100%": { opacity: 1 },
        },
        bounceIn: {
          "0%":   { opacity: 0, transform: "scale(0.3)" },
          "50%":  { opacity: 1, transform: "scale(1.05)" },
          "70%":  { transform: "scale(0.9)" },
          "100%": { transform: "scale(1)" },
        },
        confetti: {
          "0%":   { transform: "scale(0) rotate(0deg)",   opacity: 1 },
          "100%": { transform: "scale(1.5) rotate(360deg)", opacity: 0 },
        },
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(0,232,127,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,232,127,0.03) 1px, transparent 1px)",
        "hero-glow":
          "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(0,232,127,0.15), transparent)",
      },
      backgroundSize: {
        "grid": "40px 40px",
      },
    },
  },
  plugins: [],
};
