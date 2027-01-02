import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
class Box { text: string; constructor() { this.text = "none"; } }
const load = (p: string): Result<string, string> => { const r = readFileSync(p); if (!r.ok) return Err(`no ${p}`); return Ok(r.value); };
const body = (b: Box, p: string, k: number): Result<number, string> => { const t = load(p).orReturn(); if (k === 1) { b.text = t; return Ok(1); } if (k === 2) { return Err(t); } b.text = t.slice(0, 3); return Ok(2); };
const step = (b: Box, p: string, k: number): number => { const r = body(b, p, k); if (!r.ok) { b.text = r.error; return 3; } return r.value; };
export const main = (): i32 => { const b = new Box(); let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(b, i === 3 ? "nope" : P, i); console.log(churn(P) > 0); console.log(b.text.slice(0, 2)); } console.log(n); return 0; };
