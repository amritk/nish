// The failure `context` makes has the first error as its cause.
interface P {
  a: i32;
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

const make = (b: Bad): Result<i32, Bad> => Err(b);

export const main = (): i32 => {
  const p: P = { a: 2 };
  const res = make(new Bad([{ a: 1 }]));
  const c = res.context(Code.Load, "c");
  if (res.isOk()) {
    return 1;
  }
  if (c.isOk()) {
    return 1;
  }
  const g: Bad | null = findCause(c.error);
  if (g === null) {
    return 1;
  }
  const r = res.error.ps[0];
  g.ps.push(p);
  return r.a;
};
