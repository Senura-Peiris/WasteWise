import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  devtools: {
    apply: "serve",
  },

  plugins: [react()],

  build: {
    outDir: `dist-${mode}`,
    emptyOutDir: true,
  },

  define: {
    __WASTEWISE_PORTAL__: JSON.stringify(mode),
  },
}));
