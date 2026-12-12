import { createClient } from "@supabase/supabase-js";
import { problems } from "./catalog";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const db = url && key ? createClient(url, key) : null;
export type Attempt = {
  id: string;
  problem: string;
  passed: boolean;
  hints: number;
  created_at: string;
};
const storage = "ml.attempts.1";
export async function session() {
  if (!db) return null;
  const { data, error } = await db.auth.getSession();
  if (error) throw error;
  return data.session;
}
export async function history(
  action: "read" | "clear" | Attempt,
): Promise<Attempt[]> {
  const user = (await session())?.user;
  if (db && user) {
    const base = db.from("attempts");
    const response = await (action === "read"
      ? base
          .select("*")
          .eq("owner", user.id)
          .order("created_at", { ascending: false })
      : action === "clear"
        ? base.delete().eq("owner", user.id)
        : base.upsert(
            { ...action, owner: user.id },
            { ignoreDuplicates: true },
          ));
    if (response.error) throw response.error;
    return response.data || [];
  }
  if (action === "clear") {
    localStorage.removeItem(storage);
    return [];
  }
  const items: Attempt[] = JSON.parse(localStorage.getItem(storage) || "[]");
  if (action === "read") return items;
  localStorage.setItem(
    storage,
    JSON.stringify(
      [action, ...items.filter((a) => a.id !== action.id)].slice(0, 1000),
    ),
  );
  return [];
}
export function recommend(rows: Attempt[]) {
  const seen = new Set(rows.map((a) => a.problem));
  const fresh = problems.filter((p) => !seen.has(p.id));
  const last = problems.find((p) => p.id === rows[0]?.problem);
  if (!fresh.length)
    return {
      problem: null,
      reason: "You’ve tried the whole library. Revisit an earlier challenge.",
    };
  const topic = problems.filter((p) => p.topic === last?.topic);
  const recent = Array.from(
    new Set(
      rows
        .filter((a) => topic.some((p) => p.id === a.problem))
        .map((a) => a.problem),
    ),
  ).slice(0, 3);
  if (recent.length < 3)
    return {
      problem: fresh.find((p) => p.difficulty === "Easy") || fresh[0],
      reason: "Build a baseline with a new exercise.",
    };
  const success = recent.filter((id) =>
    rows.some((a) => a.problem === id && a.passed && a.hints < 4),
  ).length;
  const levels = ["Easy", "Medium", "Hard"];
  const level =
    levels[
      Math.min(
        2,
        Math.max(0, levels.indexOf(last!.difficulty) + (success >= 2 ? 1 : -1)),
      )
    ];
  const same = fresh.filter((p) => p.topic === last?.topic);
  return {
    problem: same.find((p) => p.difficulty === level) || same[0] || fresh[0],
    reason:
      success +
      " of your last 3 " +
      last?.topic +
      " problems solved without reveal. " +
      (same.length ? "Try another in this topic." : "Try a different topic."),
  };
}
