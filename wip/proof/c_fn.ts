import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

class Box { text: string; constructor() { this.text = "none"; } }
const step = (save: (t: string) => void, p: string): number => { const q = readFileSync(p); if (!q.ok) return 0; save(q.value); return 1; };
const run = (k: Box): number => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step((t: string): void => { k.text = t; }, P); } return n; };
export const main = (): i32 => { const k = new Box(); console.log(run(k)); console.log(churn(P) > 0); console.log(k.text.slice(0, 1)); console.log(k.text.length === churn(P)); return 0; };
