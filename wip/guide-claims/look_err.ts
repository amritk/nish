import { readFileSync } from "nish:fs";
class Job { text: string; n: i32; constructor(t: string) { this.text = t; this.n = 0; } size(): i32 { return this.text.length; } }
interface Cfg { dir: string }
interface Pair { a: i32; b: boolean }
enum Kind { Small, Big }
const P: string = "/tmp/scratch/rq/big.txt";
const find = (names: string[], i: i32): Result<string, string> => { if (i < 0 || i >= names.length) { return Err(`no ${i}`); } return Ok(names[i]); };
export const main = (): i32 => { let n = 0; const names = ["a", "b"]; let last = ""; for (let i = 0; i < 300; i++) { { using a = arena(); const r = find(names, i % 2); if (r.ok) { last = r.value; } } n += last.length; } console.log(`${n}`); return 0; }
