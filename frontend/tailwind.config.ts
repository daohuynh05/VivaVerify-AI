import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-be-vietnam-pro)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        canvas: "var(--bg-canvas)",
        surface: "var(--bg-surface)",
        subtle: "var(--bg-subtle)",
        ink: {
          primary: "var(--ink-primary)",
          secondary: "var(--ink-secondary)",
          muted: "var(--ink-muted)",
        },
        brand: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
          soft: "#EFF6FF",
        },
        verified: {
          DEFAULT: "var(--verified)",
          soft: "var(--verified-surface)",
        },
        warning: {
          DEFAULT: "var(--warning)",
          soft: "var(--warning-surface)",
        },
        danger: {
          DEFAULT: "var(--danger)",
          soft: "var(--danger-surface)",
        },
        // Keep legacy `vnpt` token temporarily until old demo pages are replaced in Vòng 2-5
        vnpt: {
          50: "#eff6ff",
          100: "#dbeafe",
          500: "#1d4ed8",
          600: "#1e40af",
          700: "#1e3a8a",
          800: "#172554",
          900: "#0f172a",
        },
      },
    },
  },
  plugins: [],
};
export default config;
