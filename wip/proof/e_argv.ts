import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const step = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return process.argv.length + r.value.length; };
export const main = (): i32 => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(P); } console.log(n > 4); console.log(churn(P) > 0); console.log(process.argv[0].length > 0); return 0; };
