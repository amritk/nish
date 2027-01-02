import { readFileSync } from "nish:fs";
const P: string = "/tmp/scratch/wt3/package.json";
const churn = (p: string): i32 => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

class Note { n: i32; text: string; constructor() { this.n = 0; this.text = "none"; } step(p: string): i32 { const r = readFileSync(p); if (!r.ok) return 0; this.text = r.value; return 1; } }
const run = (k: Note): i32 => { let n: i32 = 0; for (let i: i32 = 0; i < 4; i++) { n += k.step(P); } return n; };
export const main = (): i32 => { const k = new Note(); console.log(run(k)); console.log(churn(P) > 0); console.log(k.text.slice(0, 1)); console.log(k.text.length === churn(P)); return 0; };
