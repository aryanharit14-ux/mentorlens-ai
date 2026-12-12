import { notFound } from "next/navigation";
import { problems } from "../../catalog";
import Workspace from "./workspace";
export function generateStaticParams() {
  return problems.map((p) => ({ id: p.id }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const problem = problems.find((p) => p.id === id);
  if (!problem) notFound();
  return <Workspace key={id} problem={problem} />;
}
