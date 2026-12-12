import cases from "./cases.json";
export const problems = cases;
export type Problem = (typeof problems)[number];
