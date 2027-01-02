import { createRegion, SharedRegion, unlinkRegion } from "nish/sync/shm";
import { monotonicNanos } from "nish:process";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const peek = (g: SharedRegion, p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; const w = g.lend(0, 16); return r.value.length + w.length; };
export const main = (): i32 => { const name = `nish-probe-${monotonicNanos()}`; const o = createRegion(name, 64); if (!o.ok) return 1; const g = o.value; let n: number = 0; for (let i: number = 0; i < 4; i++) { n += peek(g, P) > 0 ? 1 : 0; n += churn(P) > 0 ? 1 : 0; } console.log(n); console.log(g.close().ok); console.log(unlinkRegion(name).ok); return 0; };
