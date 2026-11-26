import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// @ts-expect-error – module JS thuần, dùng chung với server.mjs
import { materialsHandler } from "./server/materials.mjs";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    { name: "local-materials", configureServer: s => { s.middlewares.use(materialsHandler(process.cwd())); } },
  ],
  server: { port: 8765, strictPort: true },
  build: { target: "es2022", chunkSizeWarningLimit: 600 },
});
