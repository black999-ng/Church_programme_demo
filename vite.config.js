import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  root: "frontend",
  plugins: [react()],
  base: process.env.NODE_ENV === "production" ? "/static/ui/" : "/",
  server: {
    host: "0.0.0.0",
    allowedHosts: true,
    proxy: {
      "/api": "http://127.0.0.1:5000",
      "/events.json": "http://127.0.0.1:5000",
      "/download_pdf": "http://127.0.0.1:5000",
      "/download_template": "http://127.0.0.1:5000",
      "/static/images": "http://127.0.0.1:5000",
      "/static/fonts": "http://127.0.0.1:5000",
    },
  },
  build: {
    outDir: "../static/ui",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: "app.js",
        assetFileNames: (asset) =>
          asset.name?.endsWith(".css")
            ? "app.css"
            : "assets/[name]-[hash][extname]",
      },
    },
  },
});
