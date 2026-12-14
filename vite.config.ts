import { defineConfig } from "vite";
import { CONFIG } from "./config";
export default defineConfig({
  plugins: [
    {
      name: "studio-meta",
      transformIndexHtml(html) {
        return html
          .replaceAll("__title__", CONFIG.title)
          .replaceAll("__description__", CONFIG.description);
      },
    },
  ],
});
