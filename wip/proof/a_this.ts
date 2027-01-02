import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

class Note { n: number; text: string; constructor() { this.n = 0; this.text = "none"; } step(p: string): number { const r = readFileSync(p); if (!r.ok) return 0; this.text = r.value; return 1; } }
const run = (k: Note): number => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += k.step(P); } return n; };
export const main = (): i32 => { const k = new Note(); console.log(run(k)); console.log(churn(P) > 0); console.log(k.text.slice(0, 1)); console.log(k.text.length === churn(P)); return 0; };
