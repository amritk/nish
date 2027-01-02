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
  return Array.from({ length: k }, (_, i) => ({
    name: `t${i}`,
    mul: muls[i],
    shift: shifts[i],
  }))
}

const STEP = (m) => `const ${m.name} = (x: i32, acc: i32): i32 => {
  const m: i32 = acc ^ wrappingMul(x, ${m.mul});
  return wrappingAdd((m >> ${m.shift}) ^ m, 1);
};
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
const next = (s: i32): i32 => {
  let t: i32 = s ^ (s << 13);
  t = t ^ (t >>> 17);
  return t ^ (t << 5);
};

const stream = (kind: i32, k: i32): i32[] => {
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
};

const run = (n: i32, fns: Step[], ts: i32[]): i32 => {
  const mask: i32 = ts.length - 1;
  let acc: i32 = 1;
  for (let i: i32 = 0; i < n; i++) {
    const j: i32 = i & mask;
    const x: i32 = ts[j];
${direct ? "" : "    const f = fns[x];\n"}    acc = ${call};
  }
  return acc;
};

export const main = (): i32 => {
  const kind: i32 = toI32(parseInt(process.argv[1]));
  const n: i32 = toI32(parseInt(process.argv[2]));
  const fns: Step[] = [${ms.map((m) => m.name).join(", ")}];
  const ts = stream(kind, ${k});
  const t: i64 = monotonicNanos();
  const r = run(n, fns, ts);
  const dt: i64 = monotonicNanos() - t;
  console.log(\`\${r} \${dt}\`);
  return 0;
};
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

const transform = (x: i32, acc: i32): i32 => {
  const m: i32 = acc ^ wrappingMul(x, 1103515245);
  return wrappingAdd((m >> 13) ^ m, 1);
};

// \`run\` reads \`init\`, so it is not \`readnone\` and LLVM cannot move it
// out from between the two clock reads.
const run = (n: i32, init: i32[]): i32 => {
  let acc: i32 = init[0];
${body}
  return acc;
};

export const main = (): i32 => {
  const init: i32[] = [1];
  const t: i64 = monotonicNanos();
  const r = run(${shape === "serial" ? 400000000 : 0} + toI32(process.argv.length) - 1, init);
  const dt: i64 = monotonicNanos() - t;
  console.log(\`\${r} \${dt}\`);
  return 0;
};
`
}

/** A derivation member: WP51 §12.1's step on the value its input cell holds. */
const DERIVE = (m) => `const d${m.name.slice(1)} = (c: Cell): i32 => {
  const x: i32 = c.value;
  const m: i32 = x ^ wrappingMul(x, ${m.mul});
  return wrappingAdd((m >> ${m.shift}) ^ m, 1);
};
`

/** Node `j`'s derivation in each form: a reference, an arrow, or a `case`. */
const SIGNAL_NODE = {
  context: (ms) => `type Derive<C, T> = (ctx: C) => T;

class Node<C, T> {
  ctx: C;
  fn: Derive<C, T>;
  out: Cell;
  constructor(ctx: C, fn: Derive<C, T>, out: Cell) {
    this.ctx = ctx;
    this.fn = fn;
    this.out = out;
  }
}

const make = (input: Cell, kind: i32, out: Cell): Node<Cell, i32> => {
  const fns: Derive<Cell, i32>[] = [${ms.map((m) => `d${m.name.slice(1)}`).join(", ")}];
  return new Node<Cell, i32>(input, fns[kind], out);
};

const propagate = (nodes: Node<Cell, i32>[]): i32 => {
  let acc: i32 = 0;
  for (const n of nodes) {
    const v: i32 = n.fn(n.ctx);
    n.out.value = v;
    acc = acc ^ v;
  }
  return acc;
};
`,
  closure: (ms) => `type Thunk<T> = () => T;

class Node<T> {
  fn: Thunk<T>;
  out: Cell;
  constructor(fn: Thunk<T>, out: Cell) {
    this.fn = fn;
    this.out = out;
  }
}

// One arrow per member, each capturing the node's input cell: a closure's
// environment is its value, so making one allocates nothing (WP93 S4). The
// last member is the fall-through, so the set is exactly the eight arrows.
const make = (input: Cell, kind: i32, out: Cell): Node<i32> => {
${ms
  .slice(0, -1)
  .map(
    (m, i) =>
      `  if (kind === ${i}) {\n    return new Node<i32>((): i32 => d${m.name.slice(1)}(input), out);\n  }\n`
  )
  .join("")}  return new Node<i32>((): i32 => d${ms.length - 1}(input), out);
};

const propagate = (nodes: Node<i32>[]): i32 => {
  let acc: i32 = 0;
  for (const n of nodes) {
    const v: i32 = n.fn();
    n.out.value = v;
    acc = acc ^ v;
  }
  return acc;
};
`,
  switch: (ms) => `class Node {
  input: Cell;
  kind: i32;
  out: Cell;
  constructor(input: Cell, kind: i32, out: Cell) {
    this.input = input;
    this.kind = kind;
    this.out = out;
  }
}

const make = (input: Cell, kind: i32, out: Cell): Node => {
  return new Node(input, kind, out);
};

// The floor: the same members called by name from a hand-written \`switch\`,
// the last one as \`default\` as the compiler's dispatcher writes it (eight
// \`case\`s and an empty default ran several times slower: the indirect predictor).
const propagate = (nodes: Node[]): i32 => {
  let acc: i32 = 0;
  for (const n of nodes) {
    let v: i32 = 0;
    switch (n.kind) {
${ms.map((m, i) => `      ${i === ms.length - 1 ? "default" : `case ${i}`}:\n        v = d${m.name.slice(1)}(n.input);\n        break;\n`).join("")}    }
    n.out.value = v;
    acc = acc ^ v;
  }
  return acc;
};
`,
}

/**
 * WP93 S5's signals graph in `form` ("context", "closure" or "switch"): 1,000
 * derivations, node j reading the output of one of the 64 nodes before it or
 * the source (one in eight), each running one of eight members drawn at
 * random. A propagation writes the source and recomputes every node in index
 * order, a topological one. Its argument is the number of propagations; it
 * prints the answer, the nanoseconds the propagations took, the bytes one
 * further propagation moved the arena by, and the bytes building the graph did.
 */
export const signalsProgram = (form) => {
  const ms = members(8)
  return `import { wrappingAdd, wrappingMul } from "nish:unsafe";

class Cell {
  value: i32 = 0;
}

${ms.map(DERIVE).join("\n")}
${SIGNAL_NODE[form](ms)}
const next = (s: i32): i32 => {
  let t: i32 = s ^ (s << 13);
  t = t ^ (t >>> 17);
  return t ^ (t << 5);
};

export const main = (): i32 => {
  const n: i32 = toI32(parseInt(process.argv[1]));
  const before: i64 = Arena.used();
  const source = new Cell();
  const cells: Cell[] = [source];
  const nodes = [make(source, 0, new Cell())];
  nodes.pop();
  let s: i32 = 463534242;
  for (let j: i32 = 0; j < 1000; j++) {
    s = next(s);
    const back: i32 = 1 + ((s >>> 4) & 63);
    const input: Cell = j >= back && ((s >>> 12) & 7) !== 0 ? cells[j + 1 - back] : source;
    s = next(s);
    const out = new Cell();
    nodes.push(make(input, (s >>> 8) & 7, out));
    cells.push(out);
  }
  const built: i64 = Arena.used() - before;
  let acc: i32 = 0;
  const t: i64 = monotonicNanos();
  for (let r: i32 = 0; r < n; r++) {
    source.value = r;
    acc = wrappingAdd(acc, propagate(nodes));
  }
  const dt: i64 = monotonicNanos() - t;
  const at: i64 = Arena.used();
  source.value = n;
  acc = wrappingAdd(acc, propagate(nodes));
  const moved: i64 = Arena.used() - at;
  console.log(\`\${acc} \${dt} \${moved} \${built}\`);
  return 0;
};
`
}
