import { readFileSync } from "nish:fs";
const P: string = "/tmp/scratch/wt3/package.json";
const churn = (p: string): i32 => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

const apply = (xs: i32[], f: (x: i32) => i32): i32 => { let n: i32 = 0; for (const x of xs) { n += f(x); } return n; };
const step = (p: string): i32 => { const q = readFileSync(p); if (!q.ok) return 0; const t = q.value; return apply([1, 2, 3], (x: i32): i32 => x + t.length); };
export const main = (): i32 => { let n: i32 = 0; for (let i: i32 = 0; i < 4; i++) { n += step(P); } console.log(n === 4 * (6 + 3 * churn(P))); return 0; };
