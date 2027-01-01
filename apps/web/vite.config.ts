import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
const dir = "node_modules/@huggingface/transformers/dist/";
mkdirSync("public/engine", { recursive: true });
for (const file of readdirSync(dir).filter((f) => f.startsWith("ort-wasm-")))
  copyFileSync(dir + file, "public/engine/" + file);
export default defineConfig({
  server: { proxy: { "/api": process.env.API_ORIGIN || "http://127.0.0.1:4410" } },
  worker: { format: "es" },
  plugins: [
    react(),
    tailwind(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        globPatterns: ["**/*.{js,html,css,svg,png,woff2,json}"],
        globIgnores: ["**/*worker*.js", "**/engine/**"],
        runtimeCaching: [
          {
            urlPattern: /\/(engine\/|assets\/intelligence\.worker-)/,
            handler: "CacheFirst",
            options: { cacheName: "model-engine" },
          },
        ],
        navigateFallback: "index.html",
      },
      manifest: {
        name: "My Tax SA",
        short_name: "My Tax SA",
        start_url: "/#spending",
        display: "standalone",
        theme_color: "#080808",
        background_color: "#080808",
        icons: [192, 512].map((n) => ({
          src: "/icon" + n + ".png",
          sizes: n + "x" + n,
          type: "image/png",
        })),
      },
    }),
  ],
});
