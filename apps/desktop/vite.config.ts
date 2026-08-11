import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
export default defineConfig({ plugins: [react()], resolve: { alias: { "@foundry/protocol": fileURLToPath(new URL("../../packages/protocol/src/index.ts", import.meta.url)) } }, server: { host: "127.0.0.1", port: 1420, strictPort: true, watch: { ignored: ["**/src-tauri/**"] } }, test: { environment: "jsdom", setupFiles: "./src/test/setup.ts" } });
