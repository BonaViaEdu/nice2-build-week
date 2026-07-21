import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/** Local-only convenience proxy; it does not alter API contracts or builds. */
export default defineConfig({
  plugins: [
    react(),
    {
      name: "nice2-public-entry",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          if (process.env.VITE_NICE2_DEMO_MODE !== "1") return html;
          return html.replace('/src/main.tsx', '/src/public-main.tsx');
        },
      },
    },
  ],
  server: {
    port: 5190,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8010",
        changeOrigin: true,
      },
    },
  },
});
