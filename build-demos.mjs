import { copyFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "vite";

const base = process.env.PAGES_BASE || "/";
for (const slug of ["sever", "luma", "puls", "auto", "auto-pro"]) {
  await build({
    root: resolve("demos", slug),
    base: base + "demo/" + slug + "/",
    build: { outDir: resolve("dist", "demo", slug), emptyOutDir: true },
  });
}
if (process.env.PAGES_BASE) await copyFile("dist/index.html", "dist/404.html");
