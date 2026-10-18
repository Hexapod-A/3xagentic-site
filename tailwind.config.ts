import type { Config } from "tailwindcss";

// Tailwind is available for new work. Its base reset is off so the kit's own CSS stays exact.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  // Prefix "tw-" keeps Tailwind classes from clashing with the kit's own class names (collapse, hidden, order-1...).
  prefix: "tw-",
  corePlugins: { preflight: false },
  theme: { extend: { colors: { accent: "#FF6002" } } },
  plugins: [],
};
export default config;
