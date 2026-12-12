"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { reviews, stats, type Vote } from "../reviews";
import { problems } from "../catalog";
export default function Report({
  version,
  ids,
  latency,
  cost,
}: {
  version: string;
  ids: string[];
  latency: number | null;
  cost: number;
}) {
  const [items, set] = useState<Vote[]>([]),
    [error, fail] = useState(false);
  useEffect(() => {
    reviews(version)
      .then(set)
      .catch(() => fail(true));
  }, [version]);
  const authored = version === "authored-v1";
  const available = problems.filter((p) => authored || ids.includes(p.id));
  const next = available.find((p) => !items.some((v) => v.problem === p.id));
  const { counts, quality } = stats(items);
  const n = items.length;
  return (
    <>
      <div className="crumb">{version} · Personal results</div>
      <h1>Evaluation lab</h1>
      <p>
        {authored
          ? "These pairs use written hints. No model calls, latency or inference costs."
          : "Median latency " +
            latency +
            " ms · Estimated total $" +
            cost.toFixed(4)}{" "}
        Scores reflect your reviews only.
      </p>
      {error && <p role="alert">History unavailable</p>}
      {next && (
        <Link className="primary action w-fit" href={"/review/lab/" + next.id}>
          Review next pair →
        </Link>
      )}
      <div className="stats">
        {["Reviewed", "Question wins", "Diagnosis wins", "Ties"].map((s, i) => (
          <section key={s} className="panel pad">
            <small>{s}</small>
            <h2>{i ? counts[i - 1] : n + " / " + problems.length}</h2>
          </section>
        ))}
      </div>
      <div className="pair">
        {quality.map((q, i) => (
          <section key={i} className="panel pad">
            <b>{i ? "Direct diagnosis" : "Guiding question"}</b>
            <p>
              Accuracy {q.accuracy} / 2 · Guidance {q.guidance} / 2
            </p>
            Solution reveals · {q.leaks} / {n}
          </section>
        ))}
      </div>
      <p>
        {available.length - n} awaiting review ·{" "}
        {problems.length - available.length} unavailable
      </p>
      <section className="panel pad">
        <b>Topic results</b>
        <p>Question wins / diagnosis wins / ties</p>
        {Array.from(new Set(problems.map((p) => p.topic))).map((topic) => {
          const selected = items.filter((v) =>
            problems.some((p) => p.id === v.problem && p.topic === topic),
          );
          return (
            <div key={topic} className="row my-3">
              {topic}
              <small>
                {stats(selected).counts.join(" / ")} · {selected.length}{" "}
                reviewed
              </small>
            </div>
          );
        })}
      </section>
      <section className="panel pad mt-5">
        <b>Failure to watch · The stuck search</b>
        <p>
          A hint that says “check the loop” points at the code but gives no way
          to diagnose the failure. Ask the learner to trace the two bounds after
          checking 3 in [3, 7]. That exposes the repeated interval without
          supplying the fix.
        </p>
      </section>
    </>
  );
}
