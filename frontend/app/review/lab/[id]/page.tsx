import { randomInt } from "node:crypto";
import { notFound } from "next/navigation";
import { problems } from "../../../catalog";
import dataset from "../../../pairs.json";
import Ballot from "./ballot";
export const dynamic = "force-dynamic";
export default async function Lab({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    p = problems.find((p) => p.id === id);
  if (!p) notFound();
  const rows = dataset.rows as { id: string; hints: string[] }[];
  const row = rows.find((r) => r.id === id);
  if (dataset.version !== "authored-v1" && !row)
    return <p>Generation incomplete for this exercise.</p>;
  const line = p.code.split("\n").findIndex((s) => s.includes(p.bug)) + 1;
  const hints = row?.hints ?? [
    p.question,
    "The fault is on line " +
      line +
      ". Trace how the expression “" +
      p.bug.trim() +
      "” changes the example result.",
  ];
  const flip = randomInt(2);
  async function reveal() {
    "use server";
    return flip;
  }
  return (
    <Ballot
      key={id}
      hints={[hints[flip], hints[1 - flip]]}
      reveal={reveal}
      version={dataset.version}
      problem={p}
    />
  );
}
