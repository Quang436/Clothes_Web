import defaultTheme from "tailwindcss/defaultTheme";
import animate from "tailwindcss-animate";

const color = (name) => `hsl(var(--${name}) / <alpha-value>)`;
const pair = (name) => ({
  DEFAULT: color(name),
  foreground: color(`${name}-foreground`),
});

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  // Bootstrap still supplies the global reset for existing pages.
  prefix: "tw-",
  corePlugins: { preflight: false },
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', ...defaultTheme.fontFamily.sans],
      },
      colors: {
        background: color("background"),
        foreground: color("foreground"),
        border: color("border"),
        input: color("input"),
        ring: color("ring"),
        primary: pair("primary"),
        secondary: pair("secondary"),
        muted: pair("muted"),
        accent: pair("accent"),
        destructive: pair("destructive"),
        card: pair("card"),
        popover: pair("popover"),
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [animate],
};
