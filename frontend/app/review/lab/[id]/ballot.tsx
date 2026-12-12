"use client";
import { useState, useEffect } from "react";
import { type Problem } from "../../../catalog";
import { reviews } from "../../../reviews";
import Link from "next/link";
export default function Ballot({
  problem: p,
  hints,
  version,
  reveal,
}: {
  problem: Problem;
  hints: string[];
  version: string;
  reveal: () => Promise<number>;
}) {
  const [state, set] = useState("Loading"),
    [flip, show] = useState(0);
  useEffect(() => {
    reviews(version)
      .then((list) =>
        set(
          list.some((v) => v.problem === p.id) ? "Already reviewed" : "Ready",
        ),
      )
      .catch(() => set("Storage unavailable"));
  }, [p.id, version]);
  async function submit(form: FormData) {
    if (state !== "Ready") return;
    set("Saving");
    try {
      const order = await reveal();
      const scores = [0, 1].map((i) => ({
        accuracy: Number(form.get("accuracy" + i)),
        guidance: Number(form.get("guidance" + i)),
        leak: form.has("leak" + i),
      }));
      const pick = Number(form.get("choice"));
      await reviews(version, {
        problem: p.id,
        version,
        choice: pick === 2 ? 2 : pick ^ order,
        scores: order ? scores.reverse() : scores,
      });
      show(order);
      set("Saved");
    } catch {
      set("Unable to save. Reload to retry.");
    }
  }
  return (
    <>
      <div className="crumb">{version} · Blind review</div>
      <h1>{p.title}</h1>
      <p>{p.task}</p>
      <div className="panel editor">
        <pre className="p-5">{p.code}</pre>
      </div>
      <p>
        Example · {JSON.stringify(p.tests[0][0])} →{" "}
        {JSON.stringify(p.tests[0][1])}. Reference fix · replace <b>{p.bug}</b>{" "}
        with <b>{p.repair}</b>.
      </p>
      <form action={submit}>
        <div className="pair">
          {hints.map((s, i) => (
            <section className="panel pad" key={i}>
              <b>
                {state === "Saved"
                  ? ["Guiding question", "Direct diagnosis"][i ^ flip]
                  : "Hint " + "AB"[i]}
              </b>
              <p>{s}</p>
              {["accuracy", "guidance"].map((metric) => (
                <label key={metric} className="row my-3 capitalize">
                  {metric}
                  <select required name={metric + i} defaultValue="">
                    <option value="" disabled>
                      Score
                    </option>
                    <option value="0">0 · Poor</option>
                    <option value="1">1 · Partial</option>
                    <option value="2">2 · Strong</option>
                  </select>
                </label>
              ))}
              <label>
                <input type="checkbox" name={"leak" + i} /> Gives away the
                solution
              </label>
            </section>
          ))}
        </div>
        {state === "Ready" ? (
          <div className="choices">
            <select
              name="choice"
              required
              aria-label="Preferred hint"
              defaultValue=""
            >
              <option value="" disabled>
                Preference
              </option>
              <option value="0">Hint A</option>
              <option value="1">Hint B</option>
              <option value="2">Tie</option>
            </select>
            <button className="primary">Save review</button>
          </div>
        ) : (
          <p role="status">{state}</p>
        )}
      </form>
      <Link className="action" href="/evaluation">
        View evaluation
      </Link>
    </>
  );
}
