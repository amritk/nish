import { readFileSync } from "nish:fs";
const P: string = "/tmp/scratch/wt3/package.json";
const churn = (p: string): i32 => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

const step = (r: Result<string, i32>, p: string): i32 => { const q = readFileSync(p); if (!q.ok) return 0; const a = r; if (a.ok) { a.value = q.value; } return 1; };
export const main = (): i32 => { const k: Result<string, i32> = Ok("a"); return step(k, P); };
