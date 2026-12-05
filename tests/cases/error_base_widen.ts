// WP67: an implementer widens to `Error` with no copy, so a walk of the
// chain reads only the prefix, whatever class each link is.
class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null;

  constructor(message: string, cause: Error | null) {
    this.message = message;
    this.cause = cause;
  }
}

// The prefix, read through `Error`: whatever class `e` is.
const show = (e: Error): string => `${e.name}: ${e.message}`;

// One step through `DbError`'s own typed `cause`: lib types an `Error`'s as
// `unknown`, so a walk past it waits for S3's `errorChain`.
const chain = (e: DbError): string => {
  const c = e.cause;
  return c === null ? show(e) : `${show(e)} <- ${show(c)}`;
};

export const main = (): i32 => {
  const root = new Error("connection reset");
  const db = new DbError("query failed", root);
  const top: Error = new Error("load failed", { cause: db });
  console.log(chain(db));
  console.log(`${show(top)} <- ${chain(db)}`);
  const c = top.cause;
  if (c === null) {
    return 1;
  }
  const widened: Error = db;
  return c === widened ? 0 : 2;
};
