import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        // AMOLED true-black surfaces
        base: {
          DEFAULT: "#000000",
          surface: "#0A0A0A",
          raised: "#111111",
          hover: "#161616",
          border: "#1F1F1F",
          borderHover: "#2A2A2A",
        },
        ink: {
          DEFAULT: "#EDEDED",
          muted: "#8B8B8B",
          faint: "#757575",
        },
        // Signature accent — warm amber/gold, used sparingly
        ember: {
          DEFAULT: "#E8A33D",
          bright: "#FFC469",
          dim: "#8A5F22",
        },
        // Contribution scale (GitHub-style green, load-bearing convention)
        grass: {
          0: "#0E0E0E",
          1: "#0D3B22",
          2: "#146836",
          3: "#1F9C4A",
          4: "#3FE573",
        },
        danger: "#E5484D",
      },
      borderRadius: {
        lg: "0.875rem",
        md: "0.625rem",
        sm: "0.375rem",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(232,163,61,0.25), 0 0 24px rgba(232,163,61,0.15)",
        card: "0 1px 0 rgba(255,255,255,0.02) inset, 0 8px 24px rgba(0,0,0,0.5)",
      },
      keyframes: {
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(232,163,61,0.45)" },
          "100%": { boxShadow: "0 0 0 8px rgba(232,163,61,0)" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 2s cubic-bezier(0.4,0,0.6,1) infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
