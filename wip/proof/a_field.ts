import { readFileSync } from "nish:fs";
const P: string = "/tmp/scratch/wt3/package.json";
const churn = (p: string): i32 => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

interface Count { n: i32; }
class Note implements Count { n: i32; text: string; constructor() { this.n = 0; this.text = "none"; } }
const step = (c: Count, p: string): i32 => { const r = readFileSync(p); if (!r.ok) return 0; c.text = r.value; return 1; };
export const main = (): i32 => { const k = new Note(); return step(k, P) + k.text.length; };
