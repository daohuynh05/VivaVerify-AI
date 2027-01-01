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
        display: ["var(--font-be-vietnam-pro)", "system-ui", "sans-serif"],
        sans: ["var(--font-be-vietnam-pro)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        canvas: "var(--bg-canvas)",
        paper: "var(--bg-paper)",
        surface: "var(--bg-surface)",
        rail: "var(--bg-rail)",
        subtle: "var(--bg-subtle)",
        line: "var(--border-line)",
        moss: {
          DEFAULT: "var(--moss)",
          hover: "var(--moss-hover)",
        },
        mint: {
          DEFAULT: "var(--mint)",
          ink: "var(--mint-ink)",
        },
        apricot: {
          DEFAULT: "var(--apricot)",
          ink: "var(--apricot-ink)",
        },
        skywash: {
          DEFAULT: "var(--skywash)",
          ink: "var(--skywash-ink)",
        },
        rosewash: {
          DEFAULT: "var(--rosewash)",
          ink: "var(--rosewash-ink)",
        },
        navy: {
          DEFAULT: "var(--bg-navy)",
          soft: "var(--bg-navy-soft)",
        },
        ink: {
          DEFAULT: "var(--ink-primary)",
          primary: "var(--ink-primary)",
          secondary: "var(--ink-secondary)",
          muted: "var(--ink-muted)",
        },
        brand: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
          soft: "var(--mint)",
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
      },
      boxShadow: {
        card: "var(--shadow-card)",
        elevated: "var(--shadow-elevated)",
        modal: "var(--shadow-modal)",
      },
    },
  },
  plugins: [],
};
export default config;
