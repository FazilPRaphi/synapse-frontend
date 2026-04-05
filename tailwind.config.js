/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        orange: {
          50:  "#fff7f3",
          100: "#ffe9de",
          200: "#ffc9af",
          300: "#ffa07d",
          400: "#ff7a4d",
          500: "#FF5A1F",
          600: "#e44d16",
          700: "#c0380a",
          800: "#97280a",
          900: "#7a1e08",
        },
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.25rem",
        "4xl": "1.5rem",
      },
      boxShadow: {
        card:       "0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)",
        "card-hover": "0 8px 40px rgba(255,90,31,0.12), 0 2px 8px rgba(0,0,0,0.05)",
        "orange-glow": "0 0 20px rgba(255,90,31,0.35), 0 4px 16px rgba(255,90,31,0.15)",
        "orange-glow-lg": "0 0 40px rgba(255,90,31,0.45), 0 8px 32px rgba(255,90,31,0.20)",
      },
      backgroundImage: {
        "orange-gradient": "linear-gradient(135deg, #FF5A1F 0%, #FF8A50 100%)",
      },
      animation: {
        "slide-up":   "slideUpFade 0.5s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in":    "fadeIn 0.4s ease both",
        "scale-in":   "scaleIn 0.35s cubic-bezier(0.22,1,0.36,1) both",
        "blob-float": "blobFloat 8s ease-in-out infinite",
        "blob-float-2": "blobFloat 10s ease-in-out infinite reverse",
        "pulse-glow": "pulseGlow 2.5s ease-in-out infinite",
      },
      keyframes: {
        slideUpFade: {
          from: { opacity: 0, transform: "translateY(18px)" },
          to:   { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: 0 },
          to:   { opacity: 1 },
        },
        scaleIn: {
          from: { opacity: 0, transform: "scale(0.95)" },
          to:   { opacity: 1, transform: "scale(1)" },
        },
        blobFloat: {
          "0%, 100%": { transform: "translate(0,0) scale(1)" },
          "33%": { transform: "translate(30px,-20px) scale(1.05)" },
          "66%": { transform: "translate(-20px,15px) scale(0.97)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(255,90,31,0.3)" },
          "50%":      { boxShadow: "0 0 40px rgba(255,90,31,0.55)" },
        },
      },
    },
  },
  plugins: [],
};
