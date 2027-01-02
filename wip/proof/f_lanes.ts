import { awaitAll, sleep, spawn } from "nish:async";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
async function step(p: string, ms: i32): Promise<number> { const r = readFileSync(p); if (!r.ok) return 0; const t = r.value.slice(0, 5); await sleep(ms); return t.charCodeAt(0) + r.value.charCodeAt(0); }
export async function main(): Promise<i32> { const [a, b, c] = await awaitAll(step(P, 9), step(P, 1), step(P, 5)); console.log(churn(P) > 0); console.log(a); console.log(b); console.log(c); return 0; }
/* asan.js looks for this line:
export const main
*/
