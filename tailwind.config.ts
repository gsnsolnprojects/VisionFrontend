import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
        },
        // Playground brand panels, per colour theme (see --pg-* in src/index.css)
        pg: {
          ink: "rgb(var(--pg-ink) / <alpha-value>)",
          ink2: "rgb(var(--pg-ink2) / <alpha-value>)",
          ink3: "rgb(var(--pg-ink3) / <alpha-value>)",
          text: "rgb(var(--pg-text) / <alpha-value>)",
          muted: "rgb(var(--pg-muted) / <alpha-value>)",
          soft: "rgb(var(--pg-soft) / <alpha-value>)",
          soft2: "rgb(var(--pg-soft2) / <alpha-value>)",
          dim: "rgb(var(--pg-dim) / <alpha-value>)",
          line: "rgb(var(--pg-line) / <alpha-value>)",
          line2: "rgb(var(--pg-line2) / <alpha-value>)",
          line3: "rgb(var(--pg-line3) / <alpha-value>)",
          track: "rgb(var(--pg-track) / <alpha-value>)",
          accent: "rgb(var(--pg-accent) / <alpha-value>)",
          "accent-edge": "rgb(var(--pg-accent-edge) / <alpha-value>)",
          "accent-mid": "rgb(var(--pg-accent-mid) / <alpha-value>)",
          "accent-leaf": "rgb(var(--pg-accent-leaf) / <alpha-value>)",
          "accent-strong": "rgb(var(--pg-accent-strong) / <alpha-value>)",
          "accent-dark": "rgb(var(--pg-accent-dark) / <alpha-value>)",
          scan: "rgb(var(--pg-scan) / <alpha-value>)",
          second: "rgb(var(--pg-second) / <alpha-value>)",
          tile: "rgb(var(--pg-tile) / <alpha-value>)",
          tile1: "rgb(var(--pg-tile1) / <alpha-value>)",
          tile2: "rgb(var(--pg-tile2) / <alpha-value>)",
          tile3: "rgb(var(--pg-tile3) / <alpha-value>)",
          part: "rgb(var(--pg-part) / <alpha-value>)",
          "part-line": "rgb(var(--pg-part-line) / <alpha-value>)",
          art: "rgb(var(--pg-art) / <alpha-value>)",
          "art-line": "rgb(var(--pg-art-line) / <alpha-value>)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "highlight-pulse": {
          "0%": { boxShadow: "0 0 0 0 hsl(var(--primary) / 0.55)" },
          "50%": { boxShadow: "0 0 0 14px hsl(var(--primary) / 0.22)" },
          "100%": { boxShadow: "0 0 0 0 hsl(var(--primary) / 0)" },
        },
        // A soft glow in the accent colour that grows and fades, for the way on once a step is finished
        "next-glow": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgb(var(--pg-accent) / 0.7)" },
          "50%": { boxShadow: "0 0 0 8px rgb(var(--pg-accent) / 0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "highlight-pulse": "highlight-pulse 2s ease-in-out 2",
        "next-glow": "next-glow 1.8s ease-out infinite",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    // Theme-only styling (see src/lib/colorTheme.ts):
    //   vision:      — Vision palette (light or dark), i.e. not the Classic theme
    //   vision-dark: — Vision palette in dark mode only
    plugin(({ addVariant }) => {
      addVariant("vision", 'html:not([data-theme="classic"]) &');
      addVariant("vision-dark", 'html.dark:not([data-theme="classic"]) &');
    }),
  ],
} satisfies Config;
