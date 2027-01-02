import { put, show } from "./store";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const step = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; put(r.value); return 1; };
export const main = (): i32 => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(P); } console.log(n); console.log(churn(P) > 0); console.log(show().slice(0, 1)); console.log(show().length === churn(P)); return 0; };
