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
        primary: {
          DEFAULT: "#0056D6",
          dark: "#003A8F",
          hover: "#0041A8",
        },
        accent: "#00A8E8",
        background: {
          DEFAULT: "#FFFFFF",
          light: "#F7F9FC",
          muted: "#EEF2F7",
        },
        text: {
          primary: "#1A1A1A",
          secondary: "#5F6B7A",
          muted: "#8A94A6",
        },
        border: "#DCE1E7",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "Open Sans", "Helvetica", "Arial", "sans-serif"],
      },
      fontSize: {
        h1: "48px",
        h2: "36px",
        h3: "28px",
        h4: "22px",
        h5: "18px",
        h6: "16px",
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
      },
      boxShadow: {
        card: "0px 4px 16px rgba(0,0,0,0.08)",
        small: "0 2px 8px rgba(0,0,0,0.06)",
      },
      borderRadius: {
        button: "6px",
        card: "8px",
        input: "6px",
      },
      transitionDuration: {
        DEFAULT: "200ms",
        slow: "300ms",
      },
    },
  },
  plugins: [],
};
export default config;
