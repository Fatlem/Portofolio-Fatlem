import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { cms } from "./scripts/vite-cms";

export default defineConfig({
  plugins: [
    cms(),
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Faathir El Tasleem",
        short_name: "Fatlem",
        description: "Portfolio Faathir El Tasleem",
        start_url: "/",
        display: "standalone",
        background_color: "#141312",
        theme_color: "#141312",
        icons: [
          { src: "/logo-192.png", sizes: "192x192", type: "image/png" },
          { src: "/logo-512.png", sizes: "512x512", type: "image/png" },
          { src: "/logo-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{css,woff2}"],
        // HTML selalu diambil dari jaringan dulu supaya perubahan dari CMS langsung terlihat.
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: ({ request, url }) => request.mode === "navigate" && !url.pathname.startsWith("/admin"),
            handler: "NetworkFirst",
            options: { cacheName: "pages", expiration: { maxEntries: 20 } },
          },
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && /^\/(assets|images|media|models)\//.test(url.pathname),
            handler: "StaleWhileRevalidate",
            options: { cacheName: "files", expiration: { maxEntries: 120 } },
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: { output: { manualChunks: { three: ["three", "@react-three/fiber"], react: ["react", "react-dom", "react-router-dom"], motion: ["framer-motion"] } } },
    chunkSizeWarningLimit: 900,
  },
});
