// `withContext` keeps the cause of the failure it is called on.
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

export const main = (): i32 => {
  const p: P = { a: 2 };
  const b = new Bad([{ a: 1 }]);
  const f = b.wrap(Code.Load, "w").withContext("k", "v");
  const g: Bad | null = findCause(f);
  if (g === null) {
    return 1;
  }
  const r = b.ps[0];
  g.ps.push(p);
  return r.a;
};
