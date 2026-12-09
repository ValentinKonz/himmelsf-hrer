import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Dient nur der Vorschau unter demo/. Die Seite selbst entsteht im Lovable-Projekt.
export default defineConfig({
  root: "demo",
  publicDir: "../public",
  plugins: [react()],
  build: { outDir: "../dist", emptyOutDir: true },
});
