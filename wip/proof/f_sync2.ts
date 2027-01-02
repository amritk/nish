import { sleep, spawn } from "nish:async";

import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const load = (p: string): Result<string, string> => { const r = readFileSync(p); if (!r.ok) return Err(`no ${p}`); return Ok(r.value); };
class Tally { text: string; constructor(t: string) { this.text = t; } }
async function late(t: Tally): Promise<void> { await sleep(3); console.log(t.text.length === churn(P)); }
async function step(p: string): Promise<number> { const r = readFileSync(p); if (!r.ok) return 0; spawn(late(new Tally(r.value))); return 1; }
const go = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; spawn(late(new Tally(r.value))); return 1; };
export async function main(): Promise<i32> { let n: number = 0; for (let i: number = 0; i < 3; i++) { using a = arena(); n += go(P); } console.log(n); await sleep(30); return 0; }
/* asan.js looks for this line:
export const main
*/
