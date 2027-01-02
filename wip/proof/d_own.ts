import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
class Box { text: string; constructor(t: string) { this.text = t; } }
const kept = new Array<Box | null>(1);
const step = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; const b = kept[0]; if (b === null) { kept[0] = new Box(r.value); } else { b.text = r.value; } return 1; };
export const main = (): i32 => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(P); } console.log(n); console.log(churn(P) > 0); const b = kept[0]; if (b !== null) { console.log(b.text.slice(0, 1)); console.log(b.text.length === churn(P)); } return 0; };
