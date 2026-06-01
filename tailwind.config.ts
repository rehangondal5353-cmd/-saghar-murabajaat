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
        // Brand palette
        forest: {
          DEFAULT: "#1B5E20",
          dark: "#134616",
          light: "#2E7D32",
        },
        amber: {
          DEFAULT: "#E65100",
          light: "#F57C00",
        },
        honey: {
          DEFAULT: "#F9A825",
          light: "#FBC02D",
        },
        cream: "#FAFAF7",
        ink: "#1A1A1A",
        muted: "#6B7280",
        line: "#E5E7EB",
        success: "#16A34A",
        danger: "#DC2626",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      spacing: {
        13: "3.25rem",
      },
      boxShadow: {
        soft: "0 4px 24px -8px rgba(27, 94, 32, 0.12)",
        "soft-lg": "0 12px 40px -12px rgba(27, 94, 32, 0.18)",
        card: "0 1px 3px rgba(0,0,0,0.04), 0 8px 24px -12px rgba(0,0,0,0.08)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "70%": { transform: "scale(1.6)", opacity: "0" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.4,0,0.6,1) infinite",
      },
    },
  },
  plugins: [],
};
export default config;
