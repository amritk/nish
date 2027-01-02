import { OPEN_CREATE, OPEN_READWRITE, openDatabase, Statement } from "nish/sqlite";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const bind = (s: Statement, p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return s.bindText(1, r.value).ok ? 1 : 0; };
export const main = (): i32 => { const o = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE); if (!o.ok) return 1; const db = o.value; const q = db.prepare("select length(?1), ?1"); if (!q.ok) return 2; const s = q.value; let n: number = 0; for (let i: number = 0; i < 4; i++) { n += bind(s, P); const k = churn(P); const g = s.step(); if (!g.ok) return 3; const x = s.columnText(1); if (x !== null && x.length === k) { n += 10; } if (!s.reset().ok) return 4; } console.log(n); return 0; };
