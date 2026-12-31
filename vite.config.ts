import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

function bundlePdfWorkerPlugin(): Plugin {
  const workerSourcePath = resolve(
    __dirname,
    "node_modules/pdfjs-dist/build/pdf.worker.min.mjs"
  );

  return {
    name: "bundle-pdfjs-worker",
    configureServer(server) {
      server.middlewares.use("/pdf.worker.min.mjs", (_req, res) => {
        res.setHeader("Content-Type", "application/javascript; charset=utf-8");
        res.end(readFileSync(workerSourcePath));
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "pdf.worker.min.mjs",
        source: readFileSync(workerSourcePath),
      });
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), bundlePdfWorkerPlugin()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "chrome120",
    sourcemap: false,
    rollupOptions: {
      input: {
        sidepanel: resolve(__dirname, "sidepanel.html"),
        background: resolve(__dirname, "src/background/index.ts"),
      },
      output: {
        entryFileNames: (chunkInfo) =>
          chunkInfo.name === "background"
            ? "background.js"
            : "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
      },
    },
  },
});
