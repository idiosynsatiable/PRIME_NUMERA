import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { offlineShell } from "./src/offline-build.ts";

export default defineConfig({
  test: { include: ["test/**/*.test.ts"] },
  plugins: [react(), offlineShell()],
  server: { host: "0.0.0.0", allowedHosts: ["terminal.local"] },
  build: { outDir: "dist", target: "es2022", sourcemap: false },
});
