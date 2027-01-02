import { Database, OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const put = (db: Database, p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; const q = db.prepare("insert into t values (?)"); if (!q.ok) return 0; const s = q.value; const b = s.bindText(1, r.value); if (!b.ok) return 0; const d = s.step(); if (!s.finalize().ok) return 0; return d.ok ? 1 : 0; };
export const main = (): i32 => { const o = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE); if (!o.ok) return 1; const db = o.value; if (!db.exec("create table t (x text)").ok) return 1; let n: number = 0; for (let i: number = 0; i < 4; i++) { n += put(db, P); } console.log(n); console.log(churn(P) > 0); const q = db.prepare("select x from t"); if (!q.ok) return 2; let m: number = 0; while (true) { const g = q.value.step(); if (!g.ok || !g.value) break; const x = q.value.columnText(0); if (x !== null && x.length === churn(P)) { m++; } } console.log(m); return 0; };
