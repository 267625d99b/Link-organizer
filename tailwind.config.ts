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
        accent: "#0b57d0",
        background: "#f0f4f8",
        text: "#1f1f1f",
      },
      fontFamily: {
        sans: ['"Google Sans Flex"', '"Google Sans"', '"Helvetica Neue"', "sans-serif"],
        serif: ['"Times New Roman"', "serif"],
      },
      fontSize: {
        h1: ["32px", { lineHeight: "36px", fontWeight: "400" }],
        h2: ["24px", { lineHeight: "29px", fontWeight: "400" }],
        h3: ["20px", { lineHeight: "24px", fontWeight: "400" }],
        h4: ["18px", { lineHeight: "22px", fontWeight: "400" }],
      },
      spacing: {
        xs: "2px",
        sm: "10px",
        md: "16px",
        lg: "20px",
        xl: "90px",
      },
      boxShadow: {
        sm: "rgba(0, 0, 0, 0.16) 0px 2px 8px -2px",
      },
    },
  },
  plugins: [],
};

export default config;
