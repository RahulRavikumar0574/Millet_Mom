import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Editorial Bone / Ivory Paper Scale
        ivory: {
          DEFAULT: "#F4EFE6",
          50: "#FBF8F3",
          100: "#F4EFE6",
          200: "#EAE1D1",
          300: "#DDD0B9",
        },
        // Deep Espresso Charcoal Ink
        ink: {
          DEFAULT: "#181411",
          muted: "#5A5046",
          soft: "#3A322B",
          deep: "#110E0C",
        },
        // Kiln Terracotta Accent
        clay: {
          DEFAULT: "#A44B2A",
          50: "#F7EAE4",
          100: "#ECD0C3",
          300: "#C97553",
          500: "#A44B2A",
          600: "#873B1F",
          700: "#6C2E17",
        },
        // Deep Oxidized Olive Accent
        moss: {
          DEFAULT: "#253024",
          50: "#EEF1ED",
          100: "#D8E0D5",
          300: "#6D7E69",
          500: "#2E3D2D",
          600: "#253024",
          700: "#1B241A",
        },
        // Legacy aliases remapped harmoniously so all existing routes/admin inherit the new palette
        sand: {
          DEFAULT: "#C9BAA2",
          50: "#F7F2E9",
          100: "#EDE4D4",
          200: "#DDD0B9",
          300: "#C9BAA2",
          400: "#A39178",
        },
        millet: {
          DEFAULT: "#6E472D",
          50: "#F7EFE7",
          100: "#EBDACD",
          200: "#D5B59B",
          300: "#B88B68",
          400: "#916442",
          500: "#6E472D",
          600: "#583722",
          700: "#422818",
        },
        forest: {
          DEFAULT: "#253024",
          50: "#EEF1ED",
          100: "#D8E0D5",
          200: "#B1C0AD",
          300: "#6D7E69",
          400: "#3B4E39",
          500: "#2E3D2D",
          600: "#253024",
          700: "#1B241A",
        },
        olive: {
          DEFAULT: "#4C5844",
          50: "#F0F2ED",
          100: "#DFE4D9",
          200: "#C1CCB5",
          300: "#95A586",
          400: "#6C7D5E",
          500: "#4C5844",
          600: "#3B4634",
        },
        cream: {
          DEFAULT: "#F4EFE6",
          50: "#FBF8F3",
          100: "#F4EFE6",
          200: "#EAE1D1",
          300: "#DDD0B9",
        },
        matte: {
          DEFAULT: "#181411",
          50: "#3A322B",
          100: "#181411",
          900: "#110E0C",
        },
        terracotta: {
          DEFAULT: "#A44B2A",
          50: "#F7EAE4",
          100: "#ECD0C3",
          200: "#D99C82",
          300: "#A44B2A",
          400: "#873B1F",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-ibm-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        soft: "0 18px 45px -24px rgba(24, 20, 17, 0.16)",
        card: "none",
        lifted: "0 28px 60px -26px rgba(24, 20, 17, 0.24)",
      },
      keyframes: {
        marqueeX: {
          "0%": { transform: "translate3d(0, 0, 0)" },
          "100%": { transform: "translate3d(-50%, 0, 0)" },
        },
      },
      animation: {
        "marquee-x": "marqueeX 38s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
