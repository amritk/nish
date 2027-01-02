import { Region, enter, free, region, regionWith } from "nish:region";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
class Item { text: string; constructor(t: string) { this.text = t; } }
const build = (): Item => { const r = readFileSync(P); return new Item(r.ok ? r.value : "none"); };
const make = (p: string): Region<Item> => { const r = readFileSync(p); const g: Region<Item> = region(build); console.log(r.ok); return g; };
const read = (i: Item): number => i.text.charCodeAt(0);
const swap = (i: Item): number => { const r = readFileSync(P); if (!r.ok) return 0; i.text = r.value; return 1; };
const step = (g: Region<Item>): number => enter(g, swap);
export const main = (): i32 => { const g = make(P); let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(g); } console.log(n); console.log(churn(P) > 0); console.log(enter(g, read)); free(g); return 0; };
