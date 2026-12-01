import { defineConfig } from "vite";

export default defineConfig({
  base: "/footprint/",
  esbuild: { jsx: "automatic" },
  build: {
    outDir: "../../footprint",
    emptyOutDir: false,
    rollupOptions: {
      output: {
        entryFileNames: "assets/footprint.js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name][extname]",
        manualChunks(id) {
          if (id.includes("node_modules/maplibre-gl")) return "vendor-maplibre";
          if (
            id.includes("node_modules/react/")
            || id.includes("node_modules/react-dom/")
            || id.includes("node_modules/scheduler/")
          ) {
            return "vendor-react";
          }
          if (
            id.includes("node_modules/world-atlas")
            || id.includes("node_modules/topojson-client")
            || id.includes("node_modules/lucide-react")
          ) {
            return "vendor-ui";
          }
        },
      },
    },
  },
});
