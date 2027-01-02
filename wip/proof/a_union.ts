import { readFileSync } from "nish:fs";
const P: string = "/tmp/scratch/wt3/package.json";
const churn = (p: string): i32 => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

enum Kind { A, B }
class Plain { readonly kind: Kind; n: i32; constructor() { this.kind = Kind.A; this.n = 0; } }
class Rich { readonly kind: Kind; text: string; constructor() { this.kind = Kind.B; this.text = "none"; } }
type Either = Plain | Rich;
const step = (c: Either, p: string): i32 => { const r = readFileSync(p); if (!r.ok) return 0; if (c instanceof Rich) { c.text = r.value; } return 1; };
const run = (k: Rich): i32 => { let n: i32 = 0; for (let i: i32 = 0; i < 4; i++) { n += step(k, P); } return n; };
export const main = (): i32 => { const k = new Rich(); console.log(run(k)); console.log(churn(P) > 0); console.log(k.text.slice(0, 1)); console.log(k.text.length === churn(P)); return 0; };
