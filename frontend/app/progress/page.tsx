"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { db, history, recommend, type Attempt } from "../history";
import { problems } from "../catalog";
export default function Progress() {
  const [rows, set] = useState<Attempt[]>([]),
    [signed, account] = useState(false),
    [error, fail] = useState(false),
    [confirm, ask] = useState(false);
  useEffect(() => {
    let current = 0;
    const refresh = async (active: boolean) => {
      const n = ++current;
      account(active);
      set([]);
      ask(false);
      try {
        const items = await history("read");
        if (n === current) {
          set(items);
          fail(false);
        }
      } catch {
        fail(true);
      }
    };
    if (!db) {
      void refresh(false);
      return;
    }
    const sub = db.auth.onAuthStateChange((_, s) => {
      setTimeout(() => refresh(!!s), 0);
    });
    return () => sub.data.subscription.unsubscribe();
  }, []);
  const count = (subset: Attempt[]) =>
    new Set(subset.map((r) => r.problem)).size;
  const next = recommend(rows);
  return (
    <>
      <div className="crumb">
        {signed ? "GitHub account" : "This browser only"}
      </div>
      <h1>My progress</h1>
      <p>
        Practice runs count here. The guided demo stays separate. Only outcomes
        and hint counts are saved with exercise IDs and timestamps.
      </p>
      {db && (
        <button
          onClick={async () => {
            const res = signed
              ? await db!.auth.signOut()
              : await db!.auth.signInWithOAuth({
                  provider: "github",
                  options: { redirectTo: location.origin + "/progress" },
                });
            if (res.error) fail(true);
          }}
        >
          {signed ? "Sign out" : "Sign in with GitHub"}
        </button>
      )}
      {error ? (
        <p role="alert">Could not access history. Reload to retry.</p>
      ) : (
        <>
          <div className="stats">
            {[
              ["Attempted", count(rows)],
              ["Solved", count(rows.filter((a) => a.passed))],
              [
                "Without reveal",
                count(rows.filter((a) => a.passed && a.hints < 4)),
              ],
              [
                "With hints",
                count(
                  rows.filter((a) => a.passed && a.hints > 0 && a.hints < 4),
                ),
              ],
            ].map(([label, n]) => (
              <section key={label} className="panel pad">
                <small>{label}</small>
                <h2>{n}</h2>
              </section>
            ))}
          </div>
          <div className="grid2">
            <section className="panel pad">
              <b>Topics</b>
              {Array.from(new Set(problems.map((p) => p.topic))).map(
                (topic) => {
                  const items = rows.filter((a) =>
                    problems.some(
                      (p) => p.id === a.problem && p.topic === topic,
                    ),
                  );
                  const n = count(items),
                    k = count(items.filter((a) => a.passed));
                  return (
                    <div className="topic" key={topic}>
                      <div className="row">
                        {topic}
                        <small>
                          {k} / {n} solved
                        </small>
                      </div>
                      <progress value={k} max={n || 1} />
                    </div>
                  );
                },
              )}
            </section>
            <section className="panel pad">
              <small>Recommended next</small>
              <h2>{next.problem?.title || "Review"}</h2>
              <p>{next.reason}</p>
              <Link
                className="primary action"
                href={next.problem ? "/solve/" + next.problem.id : "/library"}
              >
                Start practice
              </Link>
            </section>
          </div>
          {rows.length > 0 && (
            <div className="choices">
              <button
                onClick={async () => {
                  if (!confirm) return ask(true);
                  try {
                    await history("clear");
                    set([]);
                    ask(false);
                  } catch {
                    fail(true);
                  }
                }}
              >
                {confirm ? "Confirm delete" : "Delete practice history"}
              </button>
              {confirm && <button onClick={() => ask(false)}>Cancel</button>}
            </div>
          )}
        </>
      )}
    </>
  );
}
