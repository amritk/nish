import { Channel, scope } from "nish/threads";
class Pipe { ch: Channel<string>; n: number; constructor(ch: Channel<string>, n: number) { this.ch = ch; this.n = n; } }
const make = (n: number): Result<string, number> => { if (n < 0) return Err(1); let s: string = "start-"; for (let i: number = 0; i < 40; i++) { s = s + `${n + i},`; } return Ok(s); };
const noise = (n: number): number => { const r = make(n); if (!r.ok) return 0; return r.value.length; };
const feed = (c: Channel<string>, n: number): number => { const r = make(n); if (!r.ok) return 0; c.send(r.value); return 1; };
const produce = (p: Pipe): number => { let k: number = 0; for (let i: number = 0; i < p.n; i++) { k += feed(p.ch, i); k += noise(i) > 0 ? 0 : 1; const r = make(i); if (!r.ok) continue; p.ch.send(r.value); } return k; };
const consume = (p: Pipe): number => { let k: number = 0; for (const t of p.ch) { k += t.startsWith("start-") ? t.length % 7 : 1000000; noise(k % 5); } return k; };
const step = (n: number): number => { const done: number[] = [0]; const sums: number[] = [0]; const ch = new Channel<string>(); { using s = scope(); s.spawn(produce, new Pipe(ch, n), done, 0); s.spawn(consume, new Pipe(ch, 0), sums, 0); } return sums[0] + done[0]; };
export const main = (): i32 => { let n: number = 0; for (let i: number = 0; i < 4; i++) { n += step(200); } console.log(n); return 0; };
