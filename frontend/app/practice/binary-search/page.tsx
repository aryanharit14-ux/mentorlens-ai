"use client";
import { useState } from "react";
import {
  Lightbulb,
  RotateCcw,
  Play,
  Terminal,
  ArrowRight,
  ChevronRight,
  Check,
  Blocks,
} from "lucide-react";
import Link from "next/link";
import { binary as p } from "../../problem";

const edits = ["mid", "mid - 1", "mid + 1"];
export default function Guided() {
  const [choice, pick] = useState(0),
    [level, hint] = useState(0),
    [result, run] = useState(-1);
  return (
    <>
      <div className="crumb">
        <Blocks /> Python <ChevronRight /> {p.topic}{" "}
        <span className="tag">{p.difficulty}</span>
      </div>
      <div className="row">
        <h1>{p.title}</h1>
        <button
          className="bare"
          onClick={() => {
            pick(0);
            hint(0);
            run(-1);
          }}
        >
          <RotateCcw />
          Reset
        </button>
      </div>
      <p className="lead">{p.task}</p>
      <div className="grid2">
        <section className="panel">
          <div className="editor">
            <div className="row bar">
              <strong>
                <Terminal /> search.py
              </strong>
              <small>Guided demo</small>
            </div>
            <pre>
              {p.code.split("\n").map((line, i) => (
                <div key={i} className={i === 7 ? "highlight" : ""}>
                  <i>{i + 1}</i>
                  {i === 7
                    ? "            left = " + edits[choice]
                    : line
                        .split(
                          /(\b(?:def|while|return|if|else|len|search|\d+)\b)/,
                        )
                        .map((s, k) => (
                          <span key={k} className={k % 2 ? "kw" : ""}>
                            {s}
                          </span>
                        ))}
                </div>
              ))}
            </pre>
          </div>
          <div className="pad">
            <b>Choose an edit for line 8</b>
            <div className="choices">
              {edits.map((s, i) => (
                <button
                  key={s}
                  aria-pressed={i === choice}
                  onClick={() => {
                    pick(i);
                    run(-1);
                  }}
                >
                  left = {s}
                </button>
              ))}
            </div>
            <div className="row">
              <small>Recorded trace</small>
              <button className="primary" onClick={() => run(choice)}>
                <Play />
                Run example
              </button>
            </div>
          </div>
        </section>
        <aside>
          <section className="panel pad">
            <div className="row">
              <b>Search trace</b>
              <small>Target = 7</small>
            </div>
            <div className="diagram">
              {[3, 7].map((v, i) => (
                <div key={v}>
                  <small>index {i}</small>
                  <div
                    className={i === Number(result === 2) ? "cell on" : "cell"}
                  >
                    {v}
                  </div>
                  {i === Number(result === 2)
                    ? result === 2
                      ? "found"
                      : "mid"
                    : ""}
                </div>
              ))}
            </div>
            <div role="status">
              {result < 0 ? (
                "Run the example to trace the next step."
              ) : result === 2 ? (
                <>
                  <b className="ok">
                    <Check /> All 5 checks passed
                  </b>
                  {p.examples.map((s) => (
                    <code key={s}>{s}</code>
                  ))}
                  <Link className="action" href="/review">
                    Compare two hints <ArrowRight />
                  </Link>
                </>
              ) : result === 0 ? (
                <>
                  {p.trace.map((s, i) => (
                    <code key={i}>
                      {i + 1}. {s}
                    </code>
                  ))}
                  <b>Repeated interval. The search is stuck.</b>
                </>
              ) : (
                "The lower bound moves backwards to −1. Try again."
              )}
            </div>
          </section>
          <section className="panel pad">
            <div className="row">
              <strong>
                <Lightbulb /> Tutor hints
              </strong>
              <small>{Math.min(level, 3)} / 3</small>
            </div>
            <p aria-live="polite">
              {level === 0
                ? "Need a nudge? Reveal one hint at a time."
                : level === 4
                  ? p.explanation
                  : p.hints[level - 1]}
            </p>
            {level < 4 && (
              <button onClick={() => hint(level + 1)}>
                {
                  ["Get a hint", "Next hint", "Next hint", "Reveal solution"][
                    level
                  ]
                }{" "}
                <ArrowRight />
              </button>
            )}
          </section>
          <Link className="action" href="/solve/find-seven">
            Edit and run real Python <ArrowRight />
          </Link>
        </aside>
      </div>
    </>
  );
}
