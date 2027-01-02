import { Region, enter, region } from "nish:region";

import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
const load = (p: string): Result<string, string> => { const r = readFileSync(p); if (!r.ok) return Err(`no ${p}`); return Ok(r.value); };
class Item { text: string; constructor(t: string) { this.text = t; } }
const build = (): Item => new Item("none");
const size = (i: Item): number => i.text.length;
const put = (g: Region<Item>, r: Result<string, string>): number => { if (!r.ok) return 0; const t = r.value; return enter(g, (i: Item): number => { i.text = t; return 1; }); };
export const main = (): i32 => { const g: Region<Item> = region(build); let n: number = 0; for (let i: number = 0; i < 4; i++) { using a = arena(); n += put(g, load(P)); } console.log(n); console.log(churn(P) > 0); console.log(enter(g, size) === churn(P)); return 0; };
