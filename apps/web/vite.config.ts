import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
const dir = "node_modules/@huggingface/transformers/dist/";
mkdirSync("public/engine", { recursive: true });
for (const file of readdirSync(dir).filter((f) => f.startsWith("ort-wasm-")))
  copyFileSync(dir + file, "public/engine/" + file);
/** Start the two Latin fonts used above the fold without waiting for the CSS to parse. */
function preloadFoldFonts(): Plugin {
  return {
    name: "preload-fold-fonts",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        const files = Object.keys(ctx.bundle ?? {});
        const fold = files.filter((file) =>
          /^assets\/(geist-latin-wght-normal|geist-serif-latin-)[^/]+\.woff2$/.test(file),
        );
        return {
          html,
          tags: fold.map((file) => ({
            tag: "link",
            attrs: {
              rel: "preload",
              as: "font",
              type: "font/woff2",
              href: "/" + file,
              crossorigin: "anonymous",
            },
            injectTo: "head-prepend" as const,
          })),
        };
      },
    },
  };
}
export default defineConfig({
  server: { proxy: { "/api": process.env.API_ORIGIN || "http://127.0.0.1:4410" } },
  worker: { format: "es" },
  plugins: [
    react(),
    tailwind(),
    preloadFoldFonts(),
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
        id: "/",
        name: "My Tax SA",
        short_name: "My Tax SA",
        description:
          "Explore South Africa's budget per R100, see local spending and estimate your income tax privately.",
        lang: "en-ZA",
        start_url: "/",
        scope: "/",
        display: "standalone",
        theme_color: "#000000",
        background_color: "#000000",
        categories: ["finance", "government", "education"],
        icons: [192, 512].map((n) => ({
          src: "/icon" + n + ".png",
          sizes: n + "x" + n,
          type: "image/png",
          purpose: "any",
        })),
        shortcuts: [
          {
            name: "Spending",
            url: "/#spending",
            icons: [{ src: "/icon192.png", sizes: "192x192" }],
          },
          { name: "Places", url: "/#places", icons: [{ src: "/icon192.png", sizes: "192x192" }] },
          {
            name: "Collected",
            url: "/#collected",
            icons: [{ src: "/icon192.png", sizes: "192x192" }],
          },
          { name: "My Tax", url: "/#my-tax", icons: [{ src: "/icon192.png", sizes: "192x192" }] },
        ],
      },
    }),
  ],
});
