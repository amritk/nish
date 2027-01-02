import { readFileSync } from "nish:fs";
const P: string = "/tmp/scratch/wt3/package.json";
const churn = (p: string): i32 => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

class Box { text: string; constructor() { this.text = "none"; } }
const put = (r: Result<Box, i32>, t: string): void => { if (r.ok) { r.value.text = t; } };
const mid = (r: Result<Box, i32>, t: string): void => { put(r, t); };
const step = (r: Result<Box, i32>, p: string): i32 => { const q = readFileSync(p); if (!q.ok) return 0; mid(r, q.value); return 1; };
const run = (k: Box): i32 => { let n: i32 = 0; const r: Result<Box, i32> = Ok(k); for (let i: i32 = 0; i < 4; i++) { n += step(r, P); } return n; };
export const main = (): i32 => { const k = new Box(); console.log(run(k)); console.log(churn(P) > 0); console.log(k.text.slice(0, 1)); console.log(k.text.length === churn(P)); return 0; };
