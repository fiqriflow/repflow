import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#F7F4EE",
        ink: "#2E3A36",
        mute: "#7C8A84",
        line: "#E7E2D8",
        sage: { DEFAULT: "#8FB3A0", dark: "#6E9783", soft: "#E3EEE8" },
        peach: { DEFAULT: "#F2BFA7", soft: "#FBEBE2" },
        sky: { DEFAULT: "#A9C6DD", soft: "#E5EEF5" },
      },
    },
  },
  plugins: [],
};
export default config;
