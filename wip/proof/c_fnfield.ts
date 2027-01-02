import { readFileSync } from "nish:fs";
const P: string = "/tmp/scratch/wt3/package.json";
const churn = (p: string): i32 => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

class Box { text: string; constructor() { this.text = "none"; } }
class Hook { n: i32; save: (t: string) => void; constructor(s: (t: string) => void) { this.n = 0; this.save = s; } }
const step = (h: Hook, p: string): i32 => { const q = readFileSync(p); if (!q.ok) return 0; h.save(q.value); return 1; };
const run = (k: Box): i32 => { let n: i32 = 0; const h = new Hook((t: string): void => { k.text = t; }); for (let i: i32 = 0; i < 4; i++) { n += step(h, P); } return n; };
export const main = (): i32 => { const k = new Box(); console.log(run(k)); console.log(churn(P) > 0); console.log(k.text.slice(0, 1)); console.log(k.text.length === churn(P)); return 0; };
