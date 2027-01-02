import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };

const apply = (xs: number[], f: (x: number) => number): number => { let n: number = 0; for (const x of xs) { n += f(x); } return n; };
const step = (p: string): number => { const q = readFileSync(p); if (!q.ok) return 0; const t = q.value; return apply([1, 2, 3], (x: number): number => x + t.length); };
export const main = (): i32 => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(P); } console.log(n === 4 * (6 + 3 * churn(P))); return 0; };
