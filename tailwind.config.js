/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        abyss: {
          900: "#0A0E1A",
          800: "#111827",
          700: "#1A2744",
          600: "#243254",
        },
        flame: {
          50: "#FFF5E6",
          100: "#FFE4C4",
          200: "#FFB07C",
          300: "#FF7A45",
          400: "#E8441C",
          500: "#C92A0F",
          600: "#8B1A1A",
          700: "#6B1111",
        },
        ember: {
          300: "#F0C040",
          400: "#D4A017",
          500: "#B8860B",
          600: "#8B6508",
        },
        frost: {
          300: "#81D4FA",
          400: "#4FC3F7",
          500: "#29B6F6",
        },
        arcane: {
          300: "#CE93D8",
          400: "#AB47BC",
          500: "#8E24AA",
        },
      },
      fontFamily: {
        display: ['"Cinzel"', '"Noto Serif SC"', "serif"],
        body: ['"Noto Sans SC"', '"Inter"', "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "flame-flicker": "flameFlicker 2s ease-in-out infinite",
        "glow-gold": "glowGold 2s ease-in-out infinite alternate",
        "shake": "shake 0.5s ease-in-out",
        "float": "float 3s ease-in-out infinite",
        "marquee": "marquee 30s linear infinite",
      },
      keyframes: {
        flameFlicker: {
          "0%, 100%": { opacity: "1", transform: "scaleY(1)" },
          "50%": { opacity: "0.8", transform: "scaleY(1.1)" },
        },
        glowGold: {
          "0%": { boxShadow: "0 0 10px rgba(212, 160, 23, 0.4)" },
          "100%": { boxShadow: "0 0 25px rgba(212, 160, 23, 0.8), 0 0 50px rgba(212, 160, 23, 0.3)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-3px)" },
          "75%": { transform: "translateX(3px)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        marquee: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(-100%)" },
        },
      },
      boxShadow: {
        "flame": "0 0 15px rgba(232, 68, 28, 0.5), inset 0 1px 0 rgba(255,255,255,0.1)",
        "gold": "0 0 15px rgba(212, 160, 23, 0.6), inset 0 1px 0 rgba(255,255,255,0.1)",
        "frost": "0 0 15px rgba(79, 195, 247, 0.5), inset 0 1px 0 rgba(255,255,255,0.1)",
        "card": "0 4px 20px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
      },
      backgroundImage: {
        "flame-gradient": "linear-gradient(135deg, #8B1A1A 0%, #E8441C 50%, #FF7A45 100%)",
        "gold-gradient": "linear-gradient(135deg, #8B6508 0%, #D4A017 50%, #F0C040 100%)",
        "frost-gradient": "linear-gradient(135deg, #1A2744 0%, #29B6F6 50%, #81D4FA 100%)",
        "arcane-gradient": "linear-gradient(135deg, #1A2744 0%, #8E24AA 50%, #CE93D8 100%)",
      },
    },
  },
  plugins: [],
};
