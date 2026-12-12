"use client";
import Link from "next/link";
import { useState } from "react";
import { binary } from "../problem";
export default function Review() {
  const [vote, set] = useState("");
  return (
    <>
      <div className="crumb">Sample review · Authored hints</div>
      <h1>Which hint helps more?</h1>
      <p className="lead">{binary.task}</p>
      <div className="pair">
        {[
          binary.hints[1],
          "The search keeps the midpoint even after ruling out its value. Check how the lower bound changes.",
        ].map((s, i) => (
          <section key={s} className="panel pad">
            <b>
              {vote
                ? ["Guiding question", "Direct diagnosis"][i]
                : "Hint " + "AB"[i]}
            </b>
            <p>{s}</p>
            <button disabled={!!vote} onClick={() => set("Hint " + "AB"[i])}>
              Choose {"AB"[i]}
            </button>
          </section>
        ))}
      </div>
      <p>
        {vote ? (
          "Your choice · " + vote + " (demo only)"
        ) : (
          <button onClick={() => set("Tie")}>Tie</button>
        )}
      </p>
      <Link className="action" href="/evaluation">
        Score more pairs in the evaluation lab →
      </Link>
      <Link className="action" href="/practice/binary-search">
        Back to practice
      </Link>
    </>
  );
}
