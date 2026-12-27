// A reference into one array stays good across a `push` to another of the same
// element type, when nothing in the function makes them one array.
import { lend } from "nish:async";

interface P {
  a: i32;
}
interface Box {
  ps: P[];
}
class Key {
  ps: P[];
  constructor(ps: P[]) {
    this.ps = ps;
  }
}

enum Code {
  Load = "LOAD",
}
class Bad implements Error {
  readonly name: string = "Bad";
  readonly message: string = "bad";
  readonly cause: Error | null = null;
  ps: P[];
  constructor(ps: P[]) {
    this.ps = ps;
  }
}

/** Two locals, each its own array. */
const locals = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const qs: P[] = [];
  const r = ps[0];
  for (let i: i32 = 0; i < 100; i++) {
    qs.push({ a: i });
  }
  return r.a + qs.length;
};

/** The `qs` of one block names `ps`; the `qs` of the other does not. */
const shadowed = (): i32 => {
  const ps: P[] = [{ a: 2 }];
  if (ps.length > 0) {
    const qs = ps;
    qs.push({ a: 3 });
  }
  const r = ps[0];
  if (ps.length > 0) {
    const qs: P[] = [];
    qs.push({ a: 4 });
  }
  return r.a;
};

/** A parameter and an array made here. */
const collect = (ps: P[]): i32 => {
  const out: P[] = [];
  const r = ps[0];
  out.push({ a: r.a });
  out.push({ a: 5 });
  return r.a + out.length;
};

/** One field of two objects. */
const boxes = (): i32 => {
  const ps: P[] = [{ a: 7 }];
  const qs: P[] = [];
  const next: P = { a: 8 };
  const left: Box = { ps: ps };
  const right: Box = { ps: qs };
  const r = left.ps[0];
  right.ps.push(next);
  return r.a + right.ps.length;
};

const firstOf = (p: P, ps: P[]): i32 => p.a + ps.length;

/** A call handed one of two arrays does not make the two one array. */
const chosen = (): i32 => {
  const ps: P[] = [{ a: 9 }];
  const qs: P[] = [];
  const os: P[] = [{ a: 1 }];
  const sum = firstOf(os[0], ps.length > 1 ? ps : qs);
  const r = ps[0];
  qs.push({ a: 10 });
  return r.a + qs.length + sum;
};

/** The keys and the values of one map, and a set none of them is in. */
const collected = (): i32 => {
  const ps: P[] = [{ a: 11 }];
  const next: P = { a: 12 };
  const key = new Key(ps);
  const value = new Key([next]);
  const m = new Map<Key, Key>();
  m.set(key, value);
  const other = new Set<Key>();
  other.add(new Key([next]));
  const r = key.ps[0];
  for (const box of m.values()) {
    box.ps.push(next);
  }
  for (const box of other) {
    box.ps.push(next);
  }
  return r.a + value.ps.length;
};

/** Two callbacks, over arrays of arrays that share nothing. */
const callbacks = (): i32 => {
  const next: P = { a: 14 };
  const held: P[] = [{ a: 13 }];
  const left: P[][] = [held];
  const right: P[][] = [[next]];
  const r = held[0];
  left.forEach((row) => {
    console.log(`${row.length}`);
  });
  right.forEach((other) => {
    other.push(next);
  });
  return r.a + right[0].length;
};

/** Two callbacks that only read, and a push the loop makes. */
const readBack = (): i32 => {
  const next: P = { a: 14 };
  const held: P[] = [{ a: 13 }];
  const left: P[][] = [held];
  const right: P[][] = [[next]];
  const r = held[0];
  left.forEach((row) => {
    console.log(`${row.length}`);
  });
  right.forEach((other) => {
    console.log(`${other.length}`);
  });
  for (const other of right) {
    other.push(next);
  }
  return r.a + right[0].length;
};

/** Every built-in that takes a callback, over an array made here, beside a parameter. */
const beside = (ps: P[]): i32 => {
  const next: P = { a: 15 };
  const rows: P[][] = [[next]];
  const more: P[][] = [[next], [next]];
  const byName = new Map<string, P[]>();
  byName.set("a", [next]);
  const boxes = new Set<Key>();
  const box = new Key([next]);
  boxes.add(box);
  const byKey = new Map<Key, i32>();
  byKey.set(box, 1);
  const r = ps[0];
  rows.forEach((row) => {
    row.push(next);
  });
  const sizes = rows.map((row): i32 => {
    row.push(next);
    return row.length;
  });
  const kept = rows.filter((row) => {
    row.push(next);
    return row.length > 0;
  });
  const some = rows.some((row) => {
    row.push(next);
    return row.length > 9;
  });
  const every = rows.every((row) => {
    row.push(next);
    return row.length > 9;
  });
  const found = rows.findIndex((row) => {
    row.push(next);
    return row.length > 0;
  });
  more.sort((a, b) => {
    a.push(next);
    b.push(next);
    return 0;
  });
  byName.forEach((row) => {
    row.push(next);
  });
  boxes.forEach((one) => {
    one.ps.push(next);
  });
  byKey.forEach((_count, one) => {
    one.ps.push(next);
  });
  console.log(`${sizes[0]} ${kept.length} ${some} ${every} ${found}`);
  return r.a + rows[0].length + box.ps.length;
};

/** An element held inside the callback, of an array it captures. */
const inside = (ps: P[]): i32 => {
  const rows: P[][] = [[{ a: 24 }]];
  rows.forEach((row) => {
    const r = ps[0];
    row.push({ a: 25 });
    console.log(`${r.a}`);
  });
  return rows[0].length;
};

/** A callback over a parameter, beside an array made here. */
const over = (rows: P[][]): i32 => {
  const ps: P[] = [{ a: 16 }];
  const r = ps[0];
  rows.forEach((row) => {
    row.push({ a: 17 });
  });
  return r.a + rows.length;
};

/** Two results, and what `context` makes of each. */
const results = (): i32 => {
  const next: P = { a: 19 };
  const ps: P[] = [{ a: 18 }];
  const qs: P[] = [];
  const left: Result<P[], string> = Ok(ps);
  const right: Result<P[], string> = Ok(qs);
  const failed: Result<i32, P[]> = Err([next]);
  const seen = left.context(Code.Load, "left");
  const other = right.context(Code.Load, "right");
  if (seen.isErr() || other.isErr() || failed.isOk()) {
    return 1;
  }
  const r = seen.value[0];
  other.value.push(next);
  failed.error.push(next);
  return r.a + qs.length;
};

/** Two errors, each with its own chain. */
const causes = (): i32 => {
  const next: P = { a: 21 };
  const left = new Bad([{ a: 20 }]);
  const right = new Bad([next]);
  const seen: Bad | null = findCause(Failure.from(left, Code.Load, "left"));
  const wrapped = Failure.from(right, Code.Load, "right").wrap(Code.Load, "again");
  const other: Bad | null = findCause(wrapped.withContext("k", "v"));
  if (seen === null || other === null) {
    return 1;
  }
  const r = seen.ps[0];
  other.ps.push(next);
  return r.a + right.ps.length;
};

/** Two arrays lent, and two objects copied. */
const copies = (): i32 => {
  const next: P = { a: 23 };
  const ps: P[] = [{ a: 22 }];
  const qs: P[] = [];
  const os: P[] = [];
  const left = lend(ps);
  const right = lend(qs);
  const first: Box = { ps: ps };
  const second: Box = { ps: os };
  const same: Box = { ...first };
  const other: Box = { ...second };
  const r = same.ps[0];
  const l = left[0];
  right.push(next);
  other.ps.push(next);
  return r.a + l.a + qs.length + os.length;
};

export const main = (): i32 => {
  console.log(`${locals()}`);
  console.log(`${shadowed()}`);
  console.log(`${collect([{ a: 6 }])}`);
  console.log(`${boxes()}`);
  console.log(`${chosen()}`);
  console.log(`${collected()}`);
  console.log(`${callbacks()}`);
  console.log(`${readBack()}`);
  console.log(`${beside([{ a: 15 }])}`);
  console.log(`${inside([{ a: 24 }])}`);
  console.log(`${over([[], []])}`);
  console.log(`${results()}`);
  console.log(`${causes()}`);
  console.log(`${copies()}`);
  return 0;
};
