import { test, expect } from "@playwright/test";
import { stats } from "../app/reviews";
test("score report agrees with hand tally", () => {
  const scores = [
    { accuracy: 1, guidance: 2, leak: true },
    { accuracy: 2, guidance: 0, leak: false },
  ];
  const result = stats(
    [0, 0, 1, 2].map((choice, i) => ({
      choice,
      scores,
      version: "v",
      problem: String(i),
    })),
  );
  expect(result.counts).toEqual([2, 1, 1]);
  expect(result.quality[0].leaks).toBe(4);
  expect(result.quality[1].accuracy).toBe("2.00");
});
test("blind review reveals labels after vote and rejects repeats", async ({
  page,
}) => {
  await page.goto("/evaluation", { waitUntil: "networkidle" });
  await page.getByText("Review next pair", { exact: false }).click();
  await expect(page.getByText("Save review")).toBeVisible();
  await expect(page.getByText("Direct diagnosis")).toHaveCount(0);
  for (const select of await page.locator("select").all())
    await select.selectOption("2");
  await page.getByText("Save review").click();
  await expect(page.getByText("Direct diagnosis")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Already reviewed")).toBeVisible();
  await page.getByText("View evaluation").click();
  await expect(page.getByText("1 / 50", { exact: true })).toBeVisible();
});
