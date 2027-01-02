import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
class Cell<T> { at: T; n: number; constructor(at: T) { this.at = at; this.n = 0; } }
const put = <T>(c: Cell<T>, x: T, p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; c.at = x; c.n += r.value.charCodeAt(0); return 1; };
const fill = (c: Cell<string>, p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return put(c, r.value, p); };
export const main = (): i32 => { const a = new Cell<number>(0); const b = new Cell<string>("none"); let n: number = 0; for (let i: number = 0; i < 4; i++) { n += put(a, i, P) + fill(b, P); } console.log(n); console.log(a.at + a.n); console.log(churn(P) > 0); console.log(b.at.slice(0, 1)); console.log(b.at.length === churn(P)); return 0; };
