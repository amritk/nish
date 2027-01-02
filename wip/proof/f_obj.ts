import { awaitAll, sleep, spawn } from "nish:async";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
class Tally { text: string; hits: number; constructor(t: string) { this.text = t; this.hits = 0; } }
async function late(t: Tally): Promise<void> { await sleep(3); console.log(t.text.slice(0, 1)); console.log(t.text.length === churn(P)); }
async function step(p: string): Promise<number> { const r = readFileSync(p); if (!r.ok) return 0; spawn(late(new Tally(r.value))); return 1; }
export async function main(): Promise<i32> { let n: number = 0; for (let i: number = 0; i < 3; i++) { const k = await step(P); n += k; } console.log(n); console.log(churn(P) > 0); await sleep(30); return 0; }
/* asan.js looks for this line:
export const main
*/
