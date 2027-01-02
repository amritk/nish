import { readFileSync } from "nish:fs";
class Job { text: string; n: i32; constructor(t: string) { this.text = t; this.n = 0; } size(): i32 { return this.text.length; } }
interface Cfg { dir: string }
interface Pair { a: i32; b: boolean }
enum Kind { Small, Big }
const P: string = "/tmp/scratch/rq/big.txt";
const pass = (r: Result<string, string>): i32 => { if (!r.ok) { return 0; } const j = new Job(r.value); return j.size(); }; const one = (p: string): i32 => pass(Ok(p + "x"));
export const main = (): i32 => { let n = 0;  for (let i = 0; i < 300; i++) { n += one(P); } console.log(`${n}`); return 0; }
