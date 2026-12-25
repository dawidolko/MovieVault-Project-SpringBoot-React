/* vite.config.ts: builds the pages. While developing, /api goes to Spring Boot on this computer. No file is
   put into the stylesheet as a data: address, because the content security policy of the demo refuses such fonts. */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const proxy = { "/api": "http://127.0.0.1:8080" };

export default defineConfig({
  plugins: [react()],
  build: { assetsInlineLimit: 0 },
  server: { proxy },
  preview: { proxy },
});
