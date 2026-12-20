import { defineConfig } from "vite";
import { CONFIG } from "./config";
export default defineConfig({
  base: process.env.PAGES_BASE || "/",
  build: { rollupOptions: { input: ["index.html", "offer/index.html"] } },
  plugins: [
    {
      name: "studio-meta",
      transformIndexHtml(html) {
        return html
          .replaceAll("__telegram__", CONFIG.telegram)
          .replaceAll("__title__", CONFIG.title)
          .replaceAll("__description__", CONFIG.description);
      },
    },
  ],
});
