import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
function* lines(p: string): Generator<string> { const r = readFileSync(p); if (r.ok) { yield r.value; } }
export const main = (): i32 => { for (const s of lines(P)) { console.log(s.length > 0); } return 0; };
