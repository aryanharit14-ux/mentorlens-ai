"use client";
import { useState } from "react";
import Link from "next/link";
import { problems } from "../catalog";
import { ChevronRight } from "lucide-react";
export default function Library() {
  const [query, set] = useState(""),
    [topic, filter] = useState("");
  const list = problems.filter(
    (p) =>
      (!topic || topic === p.topic) &&
      [p.title, p.task, p.difficulty]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="crumb">Python · {problems.length} exercises</div>
      <h1>Problem library</h1>
      <p className="lead">
        Find the bug, test a fix and move at your own pace.
      </p>
      <div className="choices">
        <input
          placeholder="Search problems"
          aria-label="Search problems"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
        <select
          aria-label="Topic"
          value={topic}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All topics</option>
          {Array.from(new Set(problems.map((p) => p.topic))).map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="panel">
        {list.map((p) => (
          <Link className="entry" href={"/solve/" + p.id} key={p.id}>
            <span className="tag">{p.difficulty}</span>
            <b>{p.title}</b>
            <small>{p.topic}</small>
            <ChevronRight />
          </Link>
        ))}
        {!list.length && (
          <div className="pad">No matches. Try another topic or search.</div>
        )}
      </div>
    </>
  );
}
