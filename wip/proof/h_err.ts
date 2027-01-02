import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const fail = (p: string): Result<number, string> => { const r = readFileSync(p); if (!r.ok) return Ok(0); return Err(r.value); };
const step = (p: string): Result<number, string> => { const r = fail(p); if (r.ok) return Ok(1); return Err(r.error); };
export const main = (): i32 => { const r = step(P); console.log(churn(P) > 0); if (!r.ok) { console.log(r.error.slice(0, 1)); console.log(r.error.length === churn(P)); } return 0; };
