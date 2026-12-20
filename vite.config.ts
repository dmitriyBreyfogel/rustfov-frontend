import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api/v1/steam": "http://127.0.0.1:8081",
      "/api/v1": "http://127.0.0.1:8082",
    },
  },
});
