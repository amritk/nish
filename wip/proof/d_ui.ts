import { Rt } from "nish/signals";
import { makeUi } from "nish/ui/node";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const step = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; const ui = makeUi(new Rt()); ui.row().child(ui.text(r.value)); return 1; };
export const main = (): i32 => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(P); } console.log(n); console.log(churn(P) > 0); const ui = makeUi(new Rt()); console.log(ui.texts.update(0)); return 0; };
