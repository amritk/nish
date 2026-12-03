// WP67 S2: `withContext`, `hasCode` and `findCause` under `--emit-ts`, in one
// generic body instantiated at two codes, so the one TypeScript copy answers
// for both: a `Failure<E>` cause is found by its enum's texts, a class cause
// by its `name`.
enum AppCode { Load = "LOAD" }
enum IoCode { Missing = "ENOENT" }

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null;

  constructor(message: string, cause: Error | null) {
    this.message = message;
    this.cause = cause;
  }
}

const tagged = <K>(f: Failure<K>, code: string): string =>
  `${f.hasCode(code)} ${f.withContext("user", "ann").context.length}`;

export const main = (): i32 => {
  const io = Failure.internal(IoCode.Missing, "no file");
  const db = new DbError("query failed", io);
  const top = Failure.from(db, AppCode.Load, "cannot load").withContext("table", "users");
  console.log(tagged(top, "LOAD"));
  console.log(tagged(io, "LOAD"));
  const app: Failure<AppCode> | null = findCause(top);
  const deep: Failure<IoCode> | null = findCause(top);
  const found: DbError | null = findCause(top);
  console.log(app === null ? "none" : `${String(app.code)} ${app.message}`);
  console.log(deep === null ? "none" : `${String(deep.code)} ${deep.message}`);
  console.log(found === null ? "none" : found.message);
  return 0;
};
