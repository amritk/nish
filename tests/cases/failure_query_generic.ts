// WP67 S2: `e.hasCode(code)` and `findCause` inside generic bodies: one whose
// receiver is a `Failure<K>`, instantiated at an enum and a string code, and
// a `findCause` on an `<E extends Error>`, instantiated at a class and two
// `Failure`s. `e.hasCode` on a bare or `Error`-constrained `E` is refused, as
// `e.wrap` is, so the generic receiver here is a `Failure<K>`.
enum AppCode { Load = "LOAD" }

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null;

  constructor(message: string, cause: Error | null) {
    this.message = message;
    this.cause = cause;
  }
}

const isLoad = <K>(f: Failure<K>): boolean => f.hasCode("LOAD");
const dbOf = <E extends Error>(e: E): string => {
  const db: DbError | null = findCause(e);
  return db === null ? "none" : db.message;
};

export const main = (): i32 => {
  const top = Failure.internal(AppCode.Load, "load failed");
  const raw = Failure.public("LOAD", "raw load");
  const db = new DbError("query failed", top);
  console.log(`${isLoad(top)} ${isLoad(raw)} ${db.hasCode("LOAD")}`);
  console.log(`${dbOf(db)} ${dbOf(Failure.from(db, AppCode.Load, "outer"))} ${dbOf(top)}`);
  return new DbError("alone", null).hasCode("LOAD") ? 1 : 0;
};
