import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import path from "node:path";
import { realpathSync } from "node:fs";

// Windows shells may start in "c:\\..." or "C:\\..."; Rollup treats those as
// different files, so pin the root to the on-disk casing.
const root = realpathSync.native(__dirname).replace(/^[a-z]:/, (d) => d.toUpperCase());

export default defineConfig({
  root,
  plugins: [
    mdx({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
      providerImportSource: "@mdx-js/react",
    }),
    react(),
  ],
  // Loaded on demand. Found late, it would make the dev server reload the page while R is waking up.
  optimizeDeps: { include: ["webr"] },
  resolve: {
    alias: {
      "@": path.resolve(root, "./src"),
    },
  },
});
