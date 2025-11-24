/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class", // ✅ Optional — supports dark mode
  theme: {
    extend: {
      /* --------------------------------------------------------
         🎨 Curated Travel Journal Palette
      -------------------------------------------------------- */
      colors: {
        cream: "#FAFAF5", // Soft warm base
        navy: {
          DEFAULT: "#152A4A", // Deep editorial navy
          light: "#2C4166",
          dark: "#0D1C33",
        },
        gold: {
          DEFAULT: "#B8860B", // Muted ochre-gold for accents
          light: "#D4AF37",
          dark: "#8B6B00",
        },
        accent: "#D4AF37",
        // Neutral fallback backgrounds
        "bg-light": "#FAFAF5",
        "bg-dark": "#0B1220",
      },

      /* --------------------------------------------------------
         ✍️ Typography
      -------------------------------------------------------- */
      fontFamily: {
        serif: ["Merriweather", "Georgia", "serif"], // Journal-style headings
        sans: ["Inter", "ui-sans-serif", "system-ui"], // Clean readable body text
      },

      /* --------------------------------------------------------
         💫 Shadows — soft, layered, editorial
      -------------------------------------------------------- */
      boxShadow: {
        DEFAULT: "0 3px 8px rgba(0,0,0,0.08)",
        card: "0 6px 14px rgba(21,42,74,0.12)",
        elevated: "0 10px 25px rgba(0,0,0,0.15)",
        "elevated-strong":
          "0 18px 45px rgba(21,42,74,0.18), 0 6px 12px rgba(0,0,0,0.08)",
        glow: "0 0 12px rgba(184,134,11,0.4)",
      },

      /* --------------------------------------------------------
         🪩 Transitions / Effects
      -------------------------------------------------------- */
      transitionTimingFunction: {
        "soft-in-out": "cubic-bezier(0.4, 0, 0.2, 1)",
        "spring-soft": "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      transitionDuration: {
        DEFAULT: "300ms",
      },

      /* --------------------------------------------------------
         💍 Ring Highlights
      -------------------------------------------------------- */
      ringColor: {
        gold: "#D4AF37",
        navy: "#152A4A",
      },

      /* --------------------------------------------------------
         🧱 Custom Breakpoints
      -------------------------------------------------------- */
      screens: {
        xs: "480px",
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1536px",
      },

      /* --------------------------------------------------------
         🌊 Optional Decorative Gradients
      -------------------------------------------------------- */
      backgroundImage: {
        "wave-gold":
          "linear-gradient(135deg, #FAFAF5 0%, #FFFDF8 40%, #FDF3CC 100%)",
        "navy-gold":
          "linear-gradient(160deg, #152A4A 0%, #1F3C66 50%, #B8860B 100%)",
      },
    },
  },
  plugins: [
    require("@tailwindcss/typography"), // ✅ For readable rich text
    require("@tailwindcss/line-clamp"), // ✅ Clean description truncation
  ],
};
