import { test, expect } from "@playwright/test";
for (const mobile of [false, true])
  test(
    "guided search " + (mobile ? "touch" : "keyboard"),
    async ({ browser }) => {
      const page = await browser.newPage({
        hasTouch: mobile,
        viewport: { width: mobile ? 375 : 1300, height: 900 },
      });
      await page.goto("/practice/binary-search", { waitUntil: "networkidle" });
      const activate = async (name: string) => {
        const el = page.getByRole("button", { name, exact: true });
        if (mobile) await el.tap();
        else await el.press("Enter");
      };
      await activate("Run example");
      await expect(page.getByText(/Repeated interval/)).toBeVisible();
      await activate("Get a hint");
      await activate("left = mid + 1");
      await activate("Run example");
      await expect(page.getByText(/checks passed/)).toBeVisible();
      expect(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      ).toBeTruthy();
      await activate("Reset");
      await expect(page.getByText("Get a hint")).toBeVisible();
      await page.getByRole("link", { name: "Review", exact: true }).click();
      await activate("Choose B");
      await expect(page.getByText("Direct diagnosis")).toBeVisible();
      await page.close();
    },
  );
test("narrow screens keep core actions in view", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  for (const path of [
    "/library",
    "/solve/sum-all",
    "/review/lab/sum-all",
    "/progress",
    "/evaluation",
  ]) {
    await page.goto(path, { waitUntil: "networkidle" });
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      path,
    ).toBeTruthy();
  }
});
