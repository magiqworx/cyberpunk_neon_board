/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#09090b",
        neon: {
          cyan: "#00f3ff",
          pink: "#ff00ff",
          green: "#39ff14",
          yellow: "#fff01f",
          white: "#ffffff",
        },
      },
      boxShadow: {
        "glow-cyan": "0 0 12px rgba(0, 243, 255, 0.6)",
        "glow-green": "0 0 10px rgba(57, 255, 20, 0.7)",
        "glow-amber": "0 0 10px rgba(255, 191, 0, 0.7)",
      },
      fontFamily: {
        display: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};
