import pairs from "../pairs.json";
import Report from "./report";
export default function Evaluation() {
  const rows = pairs.rows as {
    id: string;
    latency: number[];
    cost: number[];
  }[];
  const times = rows.flatMap((r) => r.latency).sort((a, b) => a - b);
  const mid = times.length / 2;
  return (
    <Report
      version={pairs.version}
      ids={rows.map((r) => r.id)}
      latency={times.length ? (times[mid - 1] + times[mid]) / 2 : null}
      cost={rows.flatMap((r) => r.cost).reduce((a, b) => a + b, 0)}
    />
  );
}
