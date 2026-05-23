import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        sand: {
          DEFAULT: "#C4B5A0",
          50: "#F5F1EB",
          100: "#E8E0D4",
          200: "#D4C9B8",
          300: "#C4B5A0",
          400: "#A89880",
        },
        forest: {
          DEFAULT: "#2D4A3E",
          50: "#E8F0EC",
          100: "#C5D9CE",
          200: "#8FB39E",
          300: "#5A8A72",
          400: "#3D6354",
          500: "#2D4A3E",
          600: "#243D33",
          700: "#1A2E26",
        },
        cream: {
          DEFAULT: "#F7F3ED",
          50: "#FDFCFA",
          100: "#F7F3ED",
          200: "#EDE6DA",
        },
        matte: {
          DEFAULT: "#1A1A18",
          50: "#2A2A28",
          100: "#1A1A18",
          900: "#0D0D0C",
        },
        terracotta: {
          DEFAULT: "#C17B5C",
          50: "#F5E8E2",
          100: "#E8C9BA",
          200: "#D4A088",
          300: "#C17B5C",
          400: "#A86548",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 1.2s ease-out forwards",
        "grain": "grain 8s steps(10) infinite",
        marquee: "marquee 40s linear infinite",
        "marquee-reverse": "marquee-reverse 45s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        grain: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "10%": { transform: "translate(-5%, -10%)" },
          "20%": { transform: "translate(-15%, 5%)" },
          "30%": { transform: "translate(7%, -25%)" },
          "40%": { transform: "translate(-5%, 25%)" },
          "50%": { transform: "translate(-15%, 10%)" },
          "60%": { transform: "translate(15%, 0%)" },
          "70%": { transform: "translate(0%, 15%)" },
          "80%": { transform: "translate(3%, 35%)" },
          "90%": { transform: "translate(-10%, 10%)" },
        },
        marquee: {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-50%)" },
        },
        "marquee-reverse": {
          "0%": { transform: "translateY(-50%)" },
          "100%": { transform: "translateY(0)" },
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "earth-gradient":
          "linear-gradient(135deg, #F7F3ED 0%, #E8E0D4 50%, #C5D9CE 100%)",
        "dark-earth":
          "linear-gradient(135deg, #1A1A18 0%, #243D33 50%, #1A2E26 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
