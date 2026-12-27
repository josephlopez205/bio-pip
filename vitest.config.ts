import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    poolOptions: { forks: { execArgv: ["--import", "./tests/windows-paths.mjs"] } },
  },
});
