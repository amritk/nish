import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

import { Dyn } from "nish:dyn";
interface Sink { take(t: string): void; }
class Note implements Sink { text: string; constructor() { this.text = "none"; } take(t: string): void { this.text = t; } }
const step = (c: Dyn<Sink>, p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; c.take(r.value); return 1; };
const run = (k: Note): number => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(k, P); } return n; };
export const main = (): i32 => { const k = new Note(); console.log(run(k)); console.log(churn(P) > 0); console.log(k.text.slice(0, 1)); console.log(k.text.length === churn(P)); return 0; };
