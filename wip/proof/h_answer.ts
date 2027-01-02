import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
class Out { text: string; constructor(t: string) { this.text = t; } }
const step = (p: string): Out => { const r = readFileSync(p); if (!r.ok) return new Out("none"); return new Out(r.value); };
const str = (p: string): string => { const r = readFileSync(p); if (!r.ok) return "none"; return r.value; };
export const main = (): i32 => { const a = step(P); const b = str(P); console.log(churn(P) > 0); console.log(a.text.slice(0, 1)); console.log(a.text === b); return 0; };
