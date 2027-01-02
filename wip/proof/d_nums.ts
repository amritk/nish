import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const seen = new Array<number>(4);
const step = (p: string, i: number): number => { const r = readFileSync(p); if (!r.ok) return 0; if (i >= 0 && i < seen.length) { seen[i] = r.value.charCodeAt(0); } return 1; };
export const main = (): i32 => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(P, i); } console.log(n); console.log(churn(P) > 0); console.log(seen[0] === 123); return 0; };
