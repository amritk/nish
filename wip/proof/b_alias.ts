import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

const step = (r: Result<string, number>, p: string): number => { const q = readFileSync(p); if (!q.ok) return 0; const a = r; if (a.ok) { a.value = q.value; } return 1; };
export const main = (): i32 => { const k: Result<string, number> = Ok("a"); return step(k, P); };
