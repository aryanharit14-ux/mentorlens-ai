import { test, expect } from "@playwright/test";
import { problems } from "../app/catalog";
import fs from "node:fs";
import ts from "typescript";
test("every starter fails its example and every repair passes in the browser", async ({
  page,
}) => {
  test.setTimeout(120000);
  expect(problems.length).toBe(50);
  expect(new Set(problems.map((p) => p.id)).size).toBe(50);
  await page.goto("/");
  const source = ts.transpileModule(fs.readFileSync("app/run.ts", "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  }).outputText;
  await page.addScriptTag({ content: "var exports={};" + source });
  for (const p of problems) {
    const results = await page.evaluate(async (p) => {
      const runner = (
        window as unknown as { exports: typeof import("../app/run") }
      ).exports;
      return [
        await runner.execute(p.code, [p.tests[0]]),
        await runner.execute(p.code.replace(p.bug, p.repair), p.tests),
      ];
    }, p);
    expect
      .soft(results[0], p.id)
      .toMatch(p.id === "find-seven" ? /Time limit/ : /^Failed example/);
    expect.soft(results[1], p.id).toMatch(/^Passed/);
  }
});
