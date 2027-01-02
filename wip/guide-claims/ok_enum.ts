import { readFileSync } from "nish:fs";
class Job { text: string; n: i32; constructor(t: string) { this.text = t; this.n = 0; } size(): i32 { return this.text.length; } }
interface Cfg { dir: string }
interface Pair { a: i32; b: boolean }
enum Kind { Small, Big }
const P: string = "/tmp/scratch/rq/big.txt";
const pass = (p: string): Kind => { const r = readFileSync(p); if (!r.ok) { return Kind.Small; } const j = new Job(r.value); return j.size() > 5 ? Kind.Big : Kind.Small; };
export const main = (): i32 => { let n = 0;  for (let i = 0; i < 300; i++) { n += pass(P) === Kind.Big ? 1 : 0; } console.log(`${n}`); return 0; }
