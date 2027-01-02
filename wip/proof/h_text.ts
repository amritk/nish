import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const text = (r: Result<string, string>): string => (r.ok ? r.value : r.error);
const load = (p: string): Result<string, string> => { const r = readFileSync(p); if (!r.ok) return Err(`no ${p}`); return Ok(r.value); };
export const main = (): i32 => { let last: string = ""; let lost: string = ""; for (let i: number = 0; i < 4; i++) { last = text(load(P)); lost = text(load("nope")); } console.log(churn(P) > 0); console.log(last.slice(0, 1)); console.log(last.length === churn(P)); console.log(lost); return 0; };
