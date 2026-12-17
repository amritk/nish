// The programs bench/wp93-dispatch/run.mjs times, written as text: a set of
// `k` functions of one signature called through a `Step[]` element on a stream
// of member indices, and WP28 §11's serial and array shapes. Every member is
// WP51 §12.1's step (`acc ^ wrappingMul(x, M)`, then a shift and xor and +1),
// so a call costs the same whichever member it reaches, and only the dispatch
// differs between members.

/** WP51 §12.1's eight multipliers and shifts, then odd ones drawn for the rest. */
const members = (k) => {
  const muls = [1103515245, 22695477, 1664525, 134775813, 214013, 1103515243, 69069, -1403630843]
  const shifts = [13, 11, 15, 9, 7, 17, 5, 19]
  let s = 0x2545f491
  while (muls.length < k) {
    s = (Math.imul(s, 1664525) + 1013904223) | 0
    muls.push(s | 1)
    shifts.push(5 + ((s >>> 27) % 15))
  }
  return Array.from({ length: k }, (_, i) => ({ name: `t${i}`, mul: muls[i], shift: shifts[i] }))
}

const STEP = (m) => `function ${m.name}(x: i32, acc: i32): i32 {
  const m: i32 = acc ^ wrappingMul(x, ${m.mul});
  return wrappingAdd((m >> ${m.shift}) ^ m, 1);
}
`

/**
 * The stream program for a set of `k` (1 to 64, a power of two). Its first
 * argument picks the stream: 0 monomorphic (every call reaches t0, though all
 * `k` are in the set), 1 periodic (1,024 draws repeated), 2 aperiodic (2^20
 * draws), 3 signals (a 4,096-node forest's effects in the order propagation
 * from a random source reaches them, 2^20 of them). Its second is the number of
 * calls. With `direct`, the call names t0 instead of reading `fns`, so the
 * same loads and the same loop stand around a direct call.
 */
export const streamProgram = (k, direct = false) => {
  const ms = members(k)
  const call = direct ? "t0(i ^ x, acc)" : "f(i ^ x, acc)"
  return `import { wrappingAdd, wrappingMul } from "nish:unsafe";

${ms.map(STEP).join("\n")}
type Step = (x: i32, acc: i32) => i32;

// xorshift32: the draws every stream is made of.
function next(s: i32): i32 {
  let t: i32 = s ^ (s << 13);
  t = t ^ (t >>> 17);
  return t ^ (t << 5);
}

function stream(kind: i32, k: i32): i32[] {
  const size: i32 = kind === 0 || kind === 1 ? 1024 : 1048576;
  const ts = new Array<i32>(size);
  let s: i32 = 463534242;
  if (kind === 1 || kind === 2) {
    for (let i: i32 = 0; i < size; i++) {
      s = next(s);
      ts[i] = (s >>> 8) & (k - 1);
    }
  } else if (kind === 3) {
    // A signals graph: node j's parent is one of the 64 before it, or none
    // (one in eight is a root), and each node runs one of the k effects. A
    // write to a random node dirties its descendants, visited in index order,
    // which is a topological order; no node more than 64 past the last dirty
    // one can be dirty, so the walk stops there.
    const nodes: i32 = 4096;
    const parent = new Array<i32>(nodes);
    const effect = new Array<i32>(nodes);
    const dirty = new Array<i32>(nodes);
    for (let j: i32 = 0; j < nodes; j++) {
      s = next(s);
      const back: i32 = 1 + ((s >>> 4) & 63);
      parent[j] = j >= back && ((s >>> 12) & 7) !== 0 ? j - back : -1;
      s = next(s);
      effect[j] = (s >>> 8) & (k - 1);
      dirty[j] = 0;
    }
    let at: i32 = 0;
    let gen: i32 = 0;
    while (at < size) {
      gen = gen + 1;
      s = next(s);
      const src: i32 = (s >>> 8) & (nodes - 1);
      dirty[src] = gen;
      ts[at] = effect[src];
      at = at + 1;
      let last: i32 = src;
      for (let j: i32 = src + 1; j < nodes && j - last <= 64 && at < size; j++) {
        const p: i32 = parent[j];
        if (p >= 0 && dirty[p] === gen) {
          dirty[j] = gen;
          ts[at] = effect[j];
          at = at + 1;
          last = j;
        }
      }
    }
  } else {
    for (let i: i32 = 0; i < size; i++) {
      ts[i] = 0;
    }
  }
  return ts;
}

function run(n: i32, fns: Step[], ts: i32[]): i32 {
  const mask: i32 = ts.length - 1;
  let acc: i32 = 1;
  for (let i: i32 = 0; i < n; i++) {
    const j: i32 = i & mask;
    const x: i32 = ts[j];
${direct ? "" : "    const f = fns[x];\n"}    acc = ${call};
  }
  return acc;
}

export function main(): i32 {
  const kind: i32 = toI32(parseInt(process.argv[1]));
  const n: i32 = toI32(parseInt(process.argv[2]));
  const fns: Step[] = [${ms.map((m) => m.name).join(", ")}];
  const ts = stream(kind, ${k});
  const t: i64 = monotonicNanos();
  const r = run(n, fns, ts);
  const dt: i64 = monotonicNanos() - t;
  console.log(\`\${r} \${dt}\`);
  return 0;
}
`
}

/**
 * WP28 §11a (serial, 400M calls) and §11d (a 1,024-element \`i32[]\`, 400k
 * rounds), with \`wrappingMul\` and \`wrappingAdd\` for the \`*\` and \`+\` that
 * today's checker refuses to let overflow. §11d's text gives the shape, not
 * the program; this one passes each element and the running value.
 */
export const s74Program = (shape) => {
  const body =
    shape === "serial"
      ? `  for (let i: i32 = 0; i < n; i++) {
    acc = transform(i, acc);
  }`
      : `  const xs = new Array<i32>(1024);
  for (let j: i32 = 0; j < 1024; j++) {
    xs[j] = j * 7 + n;
  }
  for (let r: i32 = 0; r < 400000; r++) {
    for (let j: i32 = 0; j < 1024; j++) {
      acc = transform(xs[j], acc);
    }
  }`
  return `import { wrappingAdd, wrappingMul } from "nish:unsafe";

function transform(x: i32, acc: i32): i32 {
  const m: i32 = acc ^ wrappingMul(x, 1103515245);
  return wrappingAdd((m >> 13) ^ m, 1);
}

// \`run\` reads \`init\`, so it is not \`readnone\` and LLVM cannot move it
// out from between the two clock reads.
function run(n: i32, init: i32[]): i32 {
  let acc: i32 = init[0];
${body}
  return acc;
}

export function main(): i32 {
  const init: i32[] = [1];
  const t: i64 = monotonicNanos();
  const r = run(${shape === "serial" ? 400000000 : 0} + toI32(process.argv.length) - 1, init);
  const dt: i64 = monotonicNanos() - t;
  console.log(\`\${r} \${dt}\`);
  return 0;
}
`
}
