// --explain-memory on calls the pass walk charges and the report must too: a
// `new` whose constructor keeps what it allocates, run by a loop condition,
// where the constructor itself, which answers the object it builds, is not
// listed, nor is one that stores into `this`; a function that takes a function
// parameter, explained once per instantiation under its instantiated name,
// where only the instantiation that allocates is listed; a function that stores
// an allocation into what it was given, and its callers, each of which names
// the function it calls, a recursion passed over; one that fills an array it
// was given. Every other function keeps nothing past the call and is not
// listed, though a local is assigned twice, an array grows, `Arena.mark` is
// read or the function calls itself (#2895): only its loops are, each with
// where its memory goes back.
class Notes {
  text: string = "";
}

class Leaky {
  w: i32;
  constructor(k: i32, notes: Notes) {
    notes.text = `a${k}`;
    this.w = k;
  }
}

const each = (n: i32, g: (x: i32) => i32): i32 => {
  const held: string[] = [];
  for (let i = 0; i < n; i++) {
    held.push(`${g(i)}`);
  }
  return held.length;
};

const bracketed = (): i32 => {
  using a = arena();
  let s = `x`;
  s = `${s}y`;
  return s.length;
};

const scopedOnly = (n: i32): i32 => {
  let total = 0;
  for (let i = 0; i < n; i++) {
    let s = `a${i}`;
    s = `b${i}`;
    total = total + s.length;
  }
  return total;
};

const plain = (n: i32): i32 => {
  const held: string[] = [];
  for (let i = 0; i < n; i++) {
    held.push(`${i}`);
  }
  return held.length;
};

const twice = (x: i32): i32 => x * 2;

const fixed = (x: i32): string => "a";
const label = (x: i32): string => `n${x}`;

// Listed for `label` only: with `fixed`, nothing it stores was allocated.
const lastOf = (n: i32, notes: Notes, g: (x: i32) => string): i32 => {
  for (let i = 0; i < n; i++) {
    notes.text = g(i);
  }
  return notes.text.length;
};

const both = (notes: Notes): i32 => {
  const head = `${lastOf(3, notes, label)}`;
  return head.length + lastOf(3, notes, fixed);
};

const keeper = (k: i32, notes: Notes): i32 => {
  const s = `a${k}`;
  notes.text = `${s}b`;
  return s.length;
};

const middle = (k: i32, notes: Notes): i32 => {
  const t = `c${k}`;
  return t.length + keeper(k, notes);
};

const outer = (k: i32, notes: Notes): i32 => {
  const u = `o${k}`;
  return u.length + middle(k, notes);
};

const fill = (into: string[], k: i32): void => {
  into.push(`f${k}`);
};

const count = (s: string): i32 => {
  let n = 0;
  for (const ch of [s, `${s}x`]) {
    n = n + ch.length;
  }
  return n;
};

class Point {
  x: i32;
  constructor(x: i32) {
    this.x = x;
  }
}

const moved = (): i32 => {
  let p = new Point(1);
  p = new Point(2);
  return p.x;
};

const recur = (k: i32, notes: Notes): i32 => {
  const v = `r${k}`;
  if (k > 0) {
    return recur(k - 1, notes);
  }
  return v.length + keeper(k, notes);
};

const recurQuiet = (k: i32): i32 => {
  let v = `q${k}`;
  v = `${v}r`;
  return k > 0 ? recurQuiet(k - 1) : v.length;
};

const marked = (k: i32): i32 => {
  const m = Arena.mark();
  let s = `m${k}`;
  s = `${s}n`;
  return s.length + (Arena.mark() < m ? 1 : 0);
};

// It stores one and calls one that does: its own store is named first.
const own = (k: i32, notes: Notes): i32 => {
  const n = middle(k, notes);
  notes.text = `b${k}`;
  return n;
};

const markedLoop = (n: i32): i32 => {
  const m = Arena.mark();
  let total = 0;
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      using a = arena();
      const s = `x${i}`;
      total = total + s.length;
    }
  }
  return total + (Arena.mark() < m ? 1 : 0);
};

class Named {
  label: string;
  constructor(k: i32) {
    this.label = `n${k}`;
  }
}

export const main = (): void => {
  const notes = new Notes();
  const filled: string[] = [];
  let k = 0;
  while (new Leaky(k, notes).w < 3) {
    k = k + 1;
  }
  fill(filled, 1);
  console.log(
    `${each(3, twice)} ${bracketed()} ${scopedOnly(3)} ${plain(3)} ${k} ${both(notes)} ${outer(2, notes)} ${count("q")} ${moved()} ${recur(2, notes)} ${recurQuiet(2)} ${marked(1)} ${own(1, notes)} ${markedLoop(3)} ${new Named(4).label} ${filled[0]}`
  );
};
