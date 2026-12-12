import { test, expect } from "@playwright/test";
test("edit, run, fail, recover and time out", async ({ page }) => {
  await page.goto("/library", { waitUntil: "networkidle" });
  await page.getByPlaceholder("Search problems").fill("missing total");
  await page.getByText("The missing total").click();
  await expect(page.locator(".monaco-editor").first()).toBeVisible();
  await page.getByText("Plain text").click();
  const run = async (status: string) => {
    await page.getByText("Run tests").click();
    await expect(page.getByRole("status")).toContainText(status);
  };
  await run("Failed example");
  await page.route("**/runtime/*", (route) => route.abort());
  const code = page.getByLabel("Python code");
  await code.fill("def solve(x): return sum(x)");
  await run("Passed");
  await code.fill("def solve(");
  await run("Error");
  await code.fill("while True: pass");
  await run("Time limit");
  await expect(code).toHaveValue("while True: pass");
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText("Plain text").click();
  await run("Runtime unavailable");
});
