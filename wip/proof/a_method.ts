import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

interface Count { n: number; take(t: string): void; }
class Note implements Count { n: number; text: string; constructor() { this.n = 0; this.text = "none"; } take(t: string): void { this.text = t; } }
const step = (c: Count, p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; c.take(r.value); return 1; };
export const main = (): i32 => { const k = new Note(); return step(k, P) + k.text.length; };
