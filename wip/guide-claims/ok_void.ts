import { readFileSync } from "nish:fs";
class Job { text: string; n: i32; constructor(t: string) { this.text = t; this.n = 0; } size(): i32 { return this.text.length; } }
interface Cfg { dir: string }
interface Pair { a: i32; b: boolean }
enum Kind { Small, Big }
const P: string = "/tmp/scratch/rq/big.txt";
const pass = (p: string): void => { const r = readFileSync(p); if (r.ok) { const j = new Job(r.value); if (j.size() === 1) { console.log(j.text); } } };
export const main = (): i32 => { let n = 0;  for (let i = 0; i < 300; i++) { pass(P); n += 1; } console.log(`${n}`); return 0; }
