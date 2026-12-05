// The two `.context` callers `main.ts` calls across the module edge.
export enum AppCode {
  Load = "LOAD",
}

export class Box {
  v: i32;
  constructor(v: i32) {
    this.v = v;
  }
}

export const g = (n: i32): Result<Box, Failure<AppCode>> => {
  const r: Result<Box, Error> = n > 0 ? Ok(new Box(n)) : Err(new Error("neg"));
  return r.context(AppCode.Load, "cannot box");
};

export const h = (n: i32): Result<i32, Failure<AppCode>> => {
  const r: Result<i32, Error> = n > 0 ? Ok(n) : Err(new Error("neg"));
  const s = r.context(AppCode.Load, "cannot count");
  return s;
};
