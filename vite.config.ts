/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { defineConfig, type UserConfig } from "vite";
import solidPlugin from "vite-plugin-solid";

const serverConfig = {
  // Spotify api no longer allows localhost for some reason.
  host: "127.0.0.1",
  // I don't have other ports on the allow list.
  port: 5173,
  strictPort: true,
} satisfies UserConfig["server"] & UserConfig["preview"];

export default defineConfig({
  plugins: [
    tanstackRouter({ target: "solid", autoCodeSplitting: true }),
    solidPlugin(),
    tailwindcss(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  server: serverConfig,
  preview: serverConfig,
  test: {
    environment: "node",
  },
});
