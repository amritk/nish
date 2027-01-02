import { scope } from "nish/threads";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const slow = (t: string): number => { let k: number = 0; for (let j: number = 0; j < 40; j++) { for (let i: number = 0; i < t.length; i++) { k += t.charCodeAt(i); } } return k; };
const step = (p: string): number => { const out: number[] = [0, 0, 0, 0]; { using s = scope(); for (let i: i32 = 0; i < 4; i++) { const r = readFileSync(p); if (!r.ok) continue; s.spawn(slow, r.value, out, i); churn(p); } } return out[0] + out[3]; };
export const main = (): i32 => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(P); n += churn(P); } console.log(n); return 0; };
