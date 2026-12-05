// WP67 S6 (NL2851): a class constructor keeps the cause only through its one
// `this.cause = <param>`. One that ignores its cause parameter, or stores it
// and then overwrites it, does not keep `r.error`.
class Ignores implements Error {
  readonly name: string = "Ignores";
  readonly message: string;
  readonly cause: Error | null;

  constructor(message: string, cause: Error | null) {
    this.message = message;
    this.cause = null;
  }
}

class Overwrites implements Error {
  readonly name: string = "Overwrites";
  readonly message: string;
  cause: Error | null;

  constructor(message: string, cause: Error | null) {
    this.message = message;
    this.cause = cause;
    this.cause = null;
  }
}

const readCount = (ok: boolean): Result<i32, Error> => {
  return ok ? Ok(1) : Err(new Error("disk gone"));
};

const ignores = (ok: boolean): Result<i32, Ignores> => {
  const r = readCount(ok);
  if (r.isErr()) {
    return Err(new Ignores("query failed", r.error));
  }
  return Ok(r.value);
};

const overwrites = (ok: boolean): Result<i32, Overwrites> => {
  const r = readCount(ok);
  if (r.isErr()) {
    return Err(new Overwrites("query failed", r.error));
  }
  return Ok(r.value);
};

export const main = (): i32 => {
  return ignores(true).unwrapOr(0) + overwrites(true).unwrapOr(0);
};
