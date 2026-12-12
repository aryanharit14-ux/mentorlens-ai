import { test, expect } from "@playwright/test";
import { recommend, type Attempt } from "../app/history";
import { problems } from "../app/catalog";
const entry = (problem: string): Attempt => ({
  problem,
  id: problem,
  hints: 0,
  passed: true,
  created_at: "today",
});
test("recommendation handles repeats and completion", () => {
  expect(recommend([]).problem?.difficulty).toBe("Easy");
  expect(recommend([entry("sum-all"), entry("sum-all")]).problem?.id).not.toBe(
    "sum-all",
  );
  expect(recommend(problems.map((p) => entry(p.id))).problem).toBeNull();
});
test("progress persists and deletion needs confirmation", async ({ page }) => {
  await page.goto("/solve/sum-all", { waitUntil: "networkidle" });
  await page.getByText("Plain text").click();
  await page.getByLabel("Python code").fill("def solve(x): return sum(x)");
  await page.getByText("Run tests").click();
  await expect(page.getByRole("status")).toContainText("Passed");
  await page.getByRole("link", { name: "Progress", exact: true }).click();
  await expect(page.getByText("1 / 1 solved")).toBeVisible();
  await page.reload();
  await page.getByText("Delete practice history").click();
  await page.getByText("Confirm delete").click();
  await expect(page.getByText("1 / 1 solved")).toHaveCount(0);
});
test("three independent solves recommend a harder topic match", () => {
  const rows = problems
    .filter((p) => p.topic === "Arrays")
    .slice(0, 3)
    .map((p) => entry(p.id));
  expect(recommend(rows).problem?.difficulty).toBe("Medium");
  expect(recommend(rows).problem?.topic).toBe("Arrays");
  expect(recommend(rows.map((r) => ({ ...r, hints: 4 }))).reason).toContain(
    "0 of",
  );
});
