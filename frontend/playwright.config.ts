import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  use: { baseURL: "http://127.0.0.1:3187" },
  webServer: { command: "npm start -- -p 3187", url: "http://127.0.0.1:3187" },
});
