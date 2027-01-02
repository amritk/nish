import { readFileSync } from "nish:fs";
const P: string = "/tmp/scratch/wt3/package.json";
const churn = (p: string): i32 => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

interface Inner { n: i32; }
class Deep implements Inner { n: i32; text: string; constructor() { this.n = 0; this.text = "none"; } }
class Outer { inner: Inner; constructor(i: Inner) { this.inner = i; } }
const step = (o: Outer, p: string): i32 => { const r = readFileSync(p); if (!r.ok) return 0; const d = new Deep(); d.text = r.value; o.inner = d; return 1; };
const run = (o: Outer): i32 => { let n: i32 = 0; for (let i: i32 = 0; i < 4; i++) { n += step(o, P); } return n; };
export const main = (): i32 => { const o = new Outer(new Deep()); console.log(run(o)); console.log(churn(P) > 0); console.log(o.inner.n); return 0; };
