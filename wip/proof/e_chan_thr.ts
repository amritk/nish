import { Channel, scope } from "nish/threads";
import { readFileSync } from "nish:fs";
const P: string = "package.json";
const churn = (p: string): number => { const r = readFileSync(p); if (!r.ok) return 0; return r.value.length; };
class Source { out: Channel<string>; p: string; constructor(out: Channel<string>, p: string) { this.out = out; this.p = p; } }
const produce = (s: Source): number => { let n: number = 0; for (let i: number = 0; i < 4; i++) { const r = readFileSync(s.p); if (r.ok) { s.out.send(r.value); n++; } } return n; };
const consume = (c: Channel<string>): number => { let n: number = 0; for (const s of c) { n += s.charCodeAt(0); } return n; };
export const main = (): i32 => { const c = new Channel<string>(); const out: number[] = [0, 0]; { using s = scope(); s.spawn(produce, new Source(c, P), out, 0); s.spawn(consume, c, out, 1); } console.log(out[0]); console.log(out[1]); console.log(churn(P) > 0); return 0; };
