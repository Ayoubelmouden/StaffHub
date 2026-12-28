import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Le frontend (port 5173) envoie les appels /api vers le backend (port 5000)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
