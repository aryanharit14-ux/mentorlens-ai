import { defineConfig } from "@playwright/test";
const target = process.env.TEST_URL;
export default defineConfig({
  testDir: "tests",
  workers: 2,
  timeout: target ? 60000 : 30000,
  expect: { timeout: target ? 12000 : 5000 },
  use: { baseURL: target || "http://127.0.0.1:3187" },
  webServer: target
    ? undefined
    : { command: "npm start -- -p 3187", url: "http://127.0.0.1:3187" },
});
