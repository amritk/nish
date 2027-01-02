import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

interface Count { n: number; take(t: string): void; }
class Note implements Count { n: number; text: string; constructor() { this.n = 0; this.text = "none"; } take(t: string): void { this.text = t; } }
class Tally implements Count { n: number; constructor() { this.n = 0; } take(t: string): void { this.n += t.length; } }
const step = <T extends Count>(c: T, p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; c.take(r.value); return 1; };
const run = (k: Note, t: Tally): number => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(t, P); n += step(k, P); } return n; };
export const main = (): i32 => { const k = new Note(); const t = new Tally(); console.log(run(k, t)); console.log(churn(P) > 0); console.log(k.text.slice(0, 1)); console.log(k.text.length === churn(P)); return 0; };
