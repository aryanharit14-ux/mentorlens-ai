import { test, expect } from "@playwright/test";
test("mock Supabase sign-in, account-only save, live fallback and logout", async ({
  page,
}) => {
  test.skip(
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://mock.invalid" ||
      !!process.env.TEST_URL,
    "Uses isolated mock build",
  );
  const uid = "11111111-1111-4111-8111-111111111111";
  const attempts: Record<string, unknown>[] = [];
  let hints = 0;
  await page.route("https://mock.invalid/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === "/auth/v1/authorize") {
      expect(url.searchParams.get("provider")).toBe("github");
      const redirect = url.searchParams.get("redirect_to")!;
      expect(new URL(redirect).pathname).toBe("/progress");
      await route.fulfill({
        status: 302,
        headers: {
          location:
            redirect +
            "#access_token=mock-token&refresh_token=test-only&token_type=bearer&expires_in=3600",
        },
      });
    } else if (url.pathname === "/auth/v1/user")
      await route.fulfill({
        json: {
          id: uid,
          app_metadata: { provider: "github" },
          user_metadata: {},
          aud: "authenticated",
        },
      });
    else if (url.pathname === "/auth/v1/logout")
      await route.fulfill({ status: 204 });
    else if (url.pathname === "/rest/v1/attempts") {
      expect(request.headers().authorization).toBe("Bearer mock-token");
      if (request.method() === "POST") attempts.push(request.postDataJSON());
      if (request.method() === "DELETE") attempts.length = 0;
      await route.fulfill({ json: attempts });
    } else await route.abort();
  });
  await page.route("https://tutor.invalid/hints", async (route) => {
    hints++;
    await route.fulfill(
      hints === 1
        ? { json: { hint: "Which index is missing?" } }
        : { status: 503 },
    );
  });
  await page.goto("/progress", { waitUntil: "networkidle" });
  await page.getByText("Sign in with GitHub").click();
  await expect(page.getByText("GitHub account")).toBeVisible();
  await page.goto("/solve/sum-all", { waitUntil: "networkidle" });
  await page.getByLabel(/Send code/).check();
  await page.getByText("Get a hint").click();
  await expect(page.getByText("Which index is missing?")).toBeVisible();
  await page.getByText("Next hint").click();
  await expect(page.getByText(/Written hint/)).toBeVisible();
  await page.getByText("Run tests").click();
  await expect(page.getByRole("status")).toContainText("Failed example");
  expect(attempts).toHaveLength(1);
  expect(attempts[0]).toMatchObject({
    owner: uid,
    problem: "sum-all",
    hints: 2,
  });
  expect(attempts[0]).not.toHaveProperty("code");
  await page.goto("/progress");
  await expect(page.getByText("0 / 1 solved")).toBeVisible();
  await page.getByText("Sign out").click();
  await expect(page.getByText("This browser only")).toBeVisible();
  await expect(page.getByText("0 / 1 solved")).toHaveCount(0);
});
