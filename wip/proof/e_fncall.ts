import { FunctionCall, OPEN_CREATE, OPEN_READWRITE, openDatabase, stepWith } from "nish/sqlite";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const answer = (f: FunctionCall, p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; f.resultText(r.value); return 1; };
const dispatch = (call: i32): void => { answer(new FunctionCall(call), P); churn(P); };
export const main = (): i32 => { const o = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE); if (!o.ok) return 1; const db = o.value; if (!db.createFunction(1, "page", 0, false).ok) return 2; const q = db.prepare("select page() || 'x'"); if (!q.ok) return 3; const s = q.value; let n: number = 0; for (let i: number = 0; i < 4; i++) { const g = stepWith(s, dispatch); if (!g.ok) return 4; const k = churn(P); const x = s.columnText(0); if (x !== null && x.length === k + 1) { n++; } if (!s.reset().ok) return 5; } console.log(n); return 0; };
