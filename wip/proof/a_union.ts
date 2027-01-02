import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

enum Kind { A, B }
class Plain { readonly kind: Kind.A; n: number; constructor() { this.kind = Kind.A; this.n = 0; } }
class Rich { readonly kind: Kind.B; text: string; constructor() { this.kind = Kind.B; this.text = "none"; } }
type Either = Plain | Rich;
const step = (c: Either, p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; if (c.kind === Kind.B) { c.text = r.value; } return 1; };
const run = (k: Rich): number => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(k, P); } return n; };
export const main = (): i32 => { const k = new Rich(); console.log(run(k)); console.log(churn(P) > 0); console.log(k.text.slice(0, 1)); console.log(k.text.length === churn(P)); return 0; };
