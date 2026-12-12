import { session } from "./history";
import { type Problem } from "./catalog";
export const origin = process.env.NEXT_PUBLIC_API_URL;
export async function liveHint(p: Problem, code: string, level: number) {
  try {
    const s = await session();
    if (!s || !origin) return null;
    const response = await fetch(origin + "/hints", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + s.access_token,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        task: p.task,
        example: JSON.stringify(p.tests[0]),
        code,
        level,
        request_id: crypto.randomUUID(),
      }),
    });
    if (!response.ok) return null;
    const { hint } = await response.json();
    return typeof hint === "string" && hint.length <= 500 ? hint : null;
  } catch {
    return null;
  }
}
