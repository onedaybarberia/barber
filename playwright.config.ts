import { defineConfig } from "@playwright/test";

const baseURL = process.env.TEST_BASE_URL ?? "http://127.0.0.1:3000";
if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(baseURL).hostname)) {
  throw new Error("Ejecuta las pruebas E2E contra un servidor local con una base aislada.");
}

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 90_000,
  use: { baseURL, browserName: "chromium", launchOptions: { executablePath: process.env.TEST_BROWSER_BINARY } },
  reporter: "list",
});
