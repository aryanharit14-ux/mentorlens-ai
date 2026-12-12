"use client";
import { origin, liveHint } from "../../live";
import { history } from "../../history";
import { useState } from "react";
import Editor, { loader } from "@monaco-editor/react";
import { Play, Lightbulb, RotateCcw } from "lucide-react";
import Link from "next/link";
import { type Problem } from "../../catalog";
import { execute } from "../../run";
loader.config({ paths: { vs: "/monaco" } });
export default function Workspace({ problem: p }: { problem: Problem }) {
  const [code, set] = useState(p.code),
    [plain, toggle] = useState(false),
    [status, report] = useState("Ready to test."),
    [level, hint] = useState(0);
  const [live, opt] = useState(false),
    [answer, show] = useState<string | null>(null),
    [pending, wait] = useState(false);
  async function nextHint() {
    const next = level + 1;
    wait(true);
    show(live && next < 4 ? await liveHint(p, code, next) : null);
    hint(next);
    wait(false);
  }
  const busy = pending || status === "Running…";
  function edit(value: string) {
    set(value);
    report("Ready to test.");
  }
  async function run() {
    report("Running…");
    try {
      const result = await execute(code, p.tests);
      if (!result.startsWith("Runtime")) {
        try {
          await history({
            id: crypto.randomUUID(),
            problem: p.id,
            passed: result.startsWith("Passed"),
            hints: level,
            created_at: new Date().toISOString(),
          });
        } catch {
          report(result + " · Progress could not be saved");
          return;
        }
      }
      report(result);
    } catch {
      report("Runtime unavailable. Retry or open the guided demo.");
    }
  }
  const line = p.code.split("\n").findIndex((s) => s.includes(p.bug)) + 1;
  return (
    <>
      <div className="crumb">
        <Link href="/library">Library</Link> / {p.topic}
        <span className="tag">{p.difficulty}</span>
      </div>
      <div className="row">
        <h1>{p.title}</h1>
        <button
          disabled={busy}
          className="bare"
          onClick={() => {
            set(p.code);
            report("Ready to test.");
            hint(0);
            show(null);
          }}
        >
          <RotateCcw />
          Reset
        </button>
      </div>
      <p className="lead">{p.task}</p>
      <div className="grid2">
        <section className="panel">
          <div className="bar editor row">
            <b>solve.py</b>
            <button className="switch" onClick={() => toggle(!plain)}>
              {plain ? "Code editor" : "Plain text"}
            </button>
          </div>
          {plain ? (
            <textarea
              aria-label="Python code"
              spellCheck={false}
              value={code}
              disabled={busy}
              onChange={(e) => edit(e.target.value)}
            />
          ) : (
            <Editor
              height="330px"
              language="python"
              theme="vs-dark"
              value={code}
              onChange={(s) => edit(s ?? "")}
              options={{
                readOnly: busy,
                fontSize: 15,
                minimap: { enabled: false },
                automaticLayout: true,
                padding: { top: 18 },
                tabSize: 4,
              }}
            />
          )}
          <div className="row pad">
            <small>MicroPython · Runs in your browser</small>
            <button disabled={busy} className="primary" onClick={run}>
              <Play />
              Run tests
            </button>
          </div>
          <div role="status">{status}</div>
          {status.startsWith("Passed") && (
            <Link href="/progress" className="action">
              See progress and next exercise →
            </Link>
          )}
        </section>
        <aside>
          <section className="panel pad">
            <b>Example</b>
            <p>Input</p>
            <code>{JSON.stringify(p.tests[0][0])}</code>
            <p>Expected result</p>
            <code>{JSON.stringify(p.tests[0][1])}</code>
          </section>
          <section className="panel pad">
            <strong>
              <Lightbulb /> Tutor hints
            </strong>
            {origin && (
              <label className="block mt-3">
                <input
                  type="checkbox"
                  disabled={busy}
                  checked={live}
                  onChange={(e) => opt(e.target.checked)}
                />{" "}
                Send code to OpenAI for hints when signed in
              </label>
            )}
            {level > 0 && (
              <small>
                {answer
                  ? "AI hint"
                  : live && level < 4
                    ? "Written hint · AI unavailable or signed out"
                    : "Written guidance"}
              </small>
            )}
            <p>
              {pending
                ? "Preparing hint…"
                : (answer ??
                  [
                    "Try the example, then ask for a hint.",
                    p.question,
                    "Check line " +
                      line +
                      " in the original code. " +
                      p.question,
                    "Reconsider this expression: " + p.bug,
                    "Replace " + p.bug + " with " + p.repair,
                  ][level])}
            </p>
            {level < 4 && (
              <button disabled={busy} onClick={nextHint}>
                {
                  ["Get a hint", "Next hint", "Next hint", "Reveal solution"][
                    level
                  ]
                }
              </button>
            )}
          </section>
          <Link href="/practice/binary-search" className="action">
            Open guided demo
          </Link>
        </aside>
      </div>
    </>
  );
}
