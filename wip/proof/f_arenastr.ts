import { sleep, spawn } from "nish:async";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
class Tally { text: string; constructor(t: string) { this.text = t; } }
async function late(t: Tally): Promise<void> { await sleep(3); console.log(t.text.length === churn(P)); }
async function tell(t: string): Promise<void> { await sleep(3); console.log(t.length === churn(P)); }
async function step(r: Result<string, i32>): Promise<number> { if (!r.ok) return 0; spawn(tell(r.value)); return 1; }
export async function main(): Promise<i32> { let n: number = 0; for (let i: number = 0; i < 3; i++) { using a = arena(); const k = await step(readFileSync(P)); n += k; } console.log(n); console.log(churn(P) > 0); await sleep(30); return 0; }
/* asan.js looks for this line:
export const main
*/
