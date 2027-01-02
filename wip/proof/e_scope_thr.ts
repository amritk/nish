import { scope } from "nish/threads";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const size = (t: string): number => t.length;
const step = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; const out: number[] = [0, 0]; { using s = scope(); s.spawn(size, r.value, out, 0); s.spawn(size, r.value, out, 1); } return out[0] + out[1]; };
export const main = (): i32 => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(P); } console.log(churn(P) > 0); console.log(n > 8); return 0; };
