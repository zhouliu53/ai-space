import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  build: {
    target: "es2020",
    assetsInlineLimit: 4096
  },
  server: {
    host: "0.0.0.0",
    port: 5173
  }
});
