import { awaitAll, sleep, spawn } from "nish:async";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const head = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.charCodeAt(0); };
async function step(p: string, ms: i32): Promise<number> { const mine = `name ${ms}`; let n: number = head(p); await sleep(ms); n += head(p); return n + mine.length; }
export async function main(): Promise<i32> { const [a, b] = await awaitAll(step(P, 9), step(P, 1)); console.log(churn(P) > 0); console.log(a); console.log(b); return 0; }
/* asan.js looks for this line:
export const main
*/
