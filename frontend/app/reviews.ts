import { db, session } from "./history";
export type Rating = { accuracy: number; guidance: number; leak: boolean };
export type Vote = {
  problem: string;
  version: string;
  choice: number;
  scores: Rating[];
};
export async function reviews(version: string, vote?: Vote): Promise<Vote[]> {
  const user = (await session())?.user;
  if (user && db) {
    const table = db.from("reviews");
    const { data, error } = vote
      ? await table.insert({ ...vote, owner: user.id })
      : await table
          .select("problem,version,choice,scores")
          .eq("owner", user.id)
          .eq("version", version);
    if (error) throw error;
    return data ?? [];
  }
  const key = "ml.votes." + version;
  const list: Vote[] = JSON.parse(localStorage.getItem(key) || "[]");
  if (vote) {
    if (list.some((v) => v.problem === vote.problem))
      throw Error("Already reviewed");
    localStorage.setItem(key, JSON.stringify([...list, vote]));
  }
  return list;
}
export function stats(items: Vote[]) {
  const counts = [0, 1, 2].map(
    (i) => items.filter((v) => v.choice === i).length,
  );
  const quality = [0, 1].map((i) => {
    const n = items.length;
    const scores = items.map((v) => v.scores[i]);
    return {
      accuracy: n
        ? (scores.reduce((total, s) => total + s.accuracy, 0) / n).toFixed(2)
        : "—",
      guidance: n
        ? (scores.reduce((total, s) => total + s.guidance, 0) / n).toFixed(2)
        : "—",
      leaks: scores.filter((s) => s.leak).length,
    };
  });
  return { counts, quality };
}
