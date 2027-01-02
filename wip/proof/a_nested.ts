import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

interface Inner { n: number; }
class Deep implements Inner { n: number; text: string; constructor() { this.n = 0; this.text = "none"; } }
class Outer { inner: Inner; constructor(i: Inner) { this.inner = i; } }
const step = (o: Outer, p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; const d = new Deep(); d.text = r.value; o.inner = d; return 1; };
const run = (o: Outer): number => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(o, P); } return n; };
export const main = (): i32 => { const o = new Outer(new Deep()); console.log(run(o)); console.log(churn(P) > 0); console.log(o.inner.n); return 0; };
