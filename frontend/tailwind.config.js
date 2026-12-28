import forms from "@tailwindcss/forms";

// Thème identique aux maquettes Stitch (couleurs, arrondis, espacements, typographie)
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#4F46E5",
        "on-primary": "#FFFFFF",
        "primary-hover": "#4338CA",
        "primary-container": "#EEF2FF",
        "on-primary-container": "#312E81",
        "primary-deep": "#312E81",
        background: "#F9FAFB",
        "on-background": "#111827",
        surface: "#FFFFFF",
        "on-surface": "#111827",
        "surface-subtle": "#F3F4F6",
        "surface-variant": "#E5E7EB",
        "on-surface-variant": "#4B5563",
        outline: "#D1D5DB",
        "outline-variant": "#E5E7EB",
        success: "#16A34A",
        "success-container": "#DCFCE7",
        "on-success-container": "#14532D",
        warning: "#D97706",
        "warning-container": "#FEF3C7",
        "on-warning-container": "#78350F",
        error: "#DC2626",
        "error-container": "#FEE2E2",
        "on-error-container": "#7F1D1D",
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        full: "9999px",
      },
      spacing: {
        xs: "4px",
        sm: "8px",
        md: "16px",
        lg: "24px",
        xl: "32px",
      },
      fontFamily: {
        headline: ['"Inter"', "sans-serif"],
        title: ['"Inter"', "sans-serif"],
        body: ['"Inter"', "sans-serif"],
        label: ['"Inter"', "sans-serif"],
      },
      fontSize: {
        "headline-lg": ["24px", { lineHeight: "32px", letterSpacing: "-0.4px", fontWeight: "700" }],
        "headline-md": ["20px", { lineHeight: "28px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "title-lg": ["18px", { lineHeight: "26px", letterSpacing: "-0.15px", fontWeight: "600" }],
        "title-md": ["16px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" }],
        "body-md": ["14px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" }],
        "body-sm": ["13px", { lineHeight: "18px", letterSpacing: "0px", fontWeight: "400" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "500" }],
        "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.1px", fontWeight: "500" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.3px", fontWeight: "600" }],
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "250ms",
      },
    },
  },
  plugins: [forms],
};
