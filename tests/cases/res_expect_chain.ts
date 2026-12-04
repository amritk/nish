// WP67 S4: `r.expect(message)` on an `Err` prints `message: ` and the error,
// then one `caused by: ` line per further cause, rendered as `errorText`
// renders a link, and exits 1. A string or string-enum error prints as its
// text. Control bytes print as `\xHH`; the walk stops at a link it has read
// before or after 64 links and prints `(cause chain truncated)`. With no
// argument every `expect` meets an `Ok`; tests/run.js runs each failing arm
// by its argument and reads stderr and the exit status.
enum Code { NotFound = "NOT\u007fFOUND", Step = "STEP" }

enum Reason { Busy = "busy", Odd = "odd\u001bcode" }

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null = null;
  constructor(message: string) {
    this.message = message;
  }
}

class Loop implements Error {
  readonly name: string = "Loop";
  readonly message: string = "again";
  cause: Error | null = null;
}

const lookup = (fail: boolean): Result<i32, Failure<Code>> => {
  if (fail) {
    return Err(Failure.from(new DbError("disk\u0001 gone"), Code.NotFound, "no\u0002user"));
  }
  return Ok(7);
};

const long = (fail: boolean): Result<i32, Failure<Code>> => {
  if (!fail) {
    return Ok(70);
  }
  let f = Failure.internal(Code.Step, "0");
  for (let i = 1; i < 70; i++) {
    f = f.wrap(Code.Step, `${i}`);
  }
  return Err(f);
};

const looped = (fail: boolean): Result<i32, Loop> => {
  if (!fail) {
    return Ok(2);
  }
  const a = new Loop();
  const b = new Loop();
  a.cause = b;
  b.cause = a;
  return Err(a);
};

const text = (fail: boolean): Result<i32, string> => (fail ? Err("tab\there") : Ok(1));

const reason = (fail: boolean): Result<i32, Reason> => (fail ? Err(Reason.Odd) : Ok(3));

const own = (fail: boolean): Result<i32, DbError> => (fail ? Err(new DbError("locked")) : Ok(4));

export const main = (): i32 => {
  const arm = process.argv.length > 1 ? process.argv[1] : "";
  console.log(lookup(arm === "chain").expect("load user"));
  console.log(long(arm === "long").expect("long chain"));
  console.log(looped(arm === "loop").expect("looped"));
  console.log(text(arm === "string").expect("read text"));
  console.log(reason(arm === "enum").expect("pick reason"));
  console.log(own(arm === "class").expect("open db"));
  return 0;
};
