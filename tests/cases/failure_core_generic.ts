// WP67: one generic body instantiated at a text error and at an object error,
// in both orders. The checker turns `new Error(m, { cause })` and `r.context`
// into a template call in place, so each instantiation picks its own template
// from its own cause's type.
enum AppCode { Load = "LOAD" }
enum IoCode { Missing = "ENOENT" }

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null = null;
  constructor(message: string) {
    this.message = message;
  }
}

// One step through the head's own typed `cause`: lib types an `Error`'s
// `cause` as `unknown`, so a walk past it waits for S3's `errorChain`.
const linked = (e: Error, c: Error | null): string =>
  c === null ? e.message : `${e.message} <- ${c.message}`;

// Each pair is instantiated in the other order, so neither order hides a bug.
const around = <E>(why: E): Error => new Error("load failed", { cause: why });
const aroundToo = <E>(why: E): Error => new Error("load failed", { cause: why });

const relabel = <T, E>(r: Result<T, E>): Result<T, Failure<AppCode>> => r.context(AppCode.Load, "cannot load");
const relabelToo = <T, E>(r: Result<T, E>): Result<T, Failure<AppCode>> => r.context(AppCode.Load, "cannot load");

const shown = <C>(r: Result<i32, Failure<C>>): string => {
  if (r.ok) {
    return "ok";
  }
  const c = r.error.cause;
  return `${String(r.error.code)} ${linked(r.error, c)}`;
};

const fromText = (): Result<i32, string> => Err("disk full");
const fromEnum = (): Result<i32, IoCode> => Err(IoCode.Missing);
const fromDb = (): Result<i32, DbError> => Err(new DbError("no row"));

export const main = (): i32 => {
  // A text error, then an object, then an enum.
  console.log(shown(relabel(fromText())));
  console.log(shown(relabel(fromDb())));
  console.log(shown(relabel(fromEnum())));
  const a = around("disk full");
  const b = around(new DbError("no row"));
  const c = around(IoCode.Missing);
  // An object, then a text error, then an enum.
  console.log(shown(relabelToo(fromDb())));
  console.log(shown(relabelToo(fromText())));
  console.log(shown(relabelToo(fromEnum())));
  const d = aroundToo(new DbError("no row"));
  const e = aroundToo("disk full");
  const f = aroundToo(IoCode.Missing);
  // `new Error`'s `cause` is `unknown` to tsc, so only that each has one is read here.
  const linkedAll = a.cause !== null && b.cause !== null && c.cause !== null && d.cause !== null && e.cause !== null && f.cause !== null;
  console.log(`${a.message} ${linkedAll}`);
  return linkedAll ? 0 : 1;
};
