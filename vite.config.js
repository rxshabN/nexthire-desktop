import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import electron from "vite-plugin-electron";
import renderer from "vite-plugin-electron-renderer";
import path from "path";

export default defineConfig({
  root: path.join(__dirname, "src/renderer"),
  build: {
    outDir: "../../dist",
    emptyOutDir: true,
  },
  plugins: [
    react(),
    electron([
      {
        // Use absolute path to bypass the 'root' offset
        entry: path.join(__dirname, "src/main/index.js"),
        vite: {
          build: {
            outDir: path.join(__dirname, "dist/main"),
          },
        },
      },
      {
        entry: path.join(__dirname, "src/preload/index.js"),
        onstart(options) {
          options.reload();
        },
        vite: {
          build: {
            outDir: path.join(__dirname, "dist/preload"),
          },
        },
      },
    ]),
    renderer(),
  ],
});
