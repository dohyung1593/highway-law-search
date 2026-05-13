import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#003D8F",
        secondary: "#005BAC",
        accent: "#FF6B00",
      },
    },
  },
  plugins: [],
};
export default config;
