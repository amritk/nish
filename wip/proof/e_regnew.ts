import { Region, enter, region } from "nish:region";

import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const load = (p: string): Result<string, string> => { const r = readFileSync(p); if (!r.ok) return Err(`no ${p}`); return Ok(r.value); };
class Item { text: string; constructor(t: string) { this.text = t; } }
const build = (): Item => new Item("none");
const size = (i: Item): number => i.text.length;
const make = (p: string): number => { const r = readFileSync(p); const g: Region<Item> = region(build); return r.ok ? enter(g, size) : 0; };
export const main = (): i32 => { const g: Region<Item> = region(build); let n: number = 0; for (let i: number = 0; i < 4; i++) { using a = arena(); n += make(P); } console.log(n); console.log(churn(P) > 0); console.log(enter(g, size) === churn(P)); return 0; };
