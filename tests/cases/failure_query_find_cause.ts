// WP67 S2: `const c: C | null = findCause(e)` is the first link of `e`'s
// chain, `e` included, whose class is `C`, read from the declared type. A
// `Failure<A>` and a `Failure<B>` are told apart by their code type, and a
// string head has no link to find.
enum AppCode { NotFound = "NOT_FOUND" }
enum IoCode { Missing = "ENOENT" }

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null;
  readonly table: string;

  constructor(message: string, cause: Error | null, table: string) {
    this.message = message;
    this.cause = cause;
    this.table = table;
  }
}

class NetError implements Error {
  readonly name: string = "NetError";
  readonly message: string = "offline";
  readonly cause: Error | null = null;
}

export const main = (): i32 => {
  const io = Failure.internal(IoCode.Missing, "no file");
  const db = new DbError("query failed", io, "users");
  const top = Failure.from(db, AppCode.NotFound, "user missing");
  const found: DbError | null = findCause(top);
  console.log(found === null ? "none" : `${found.table} ${found.message}`);
  const app: Failure<AppCode> | null = findCause(top);
  console.log(app === null ? "none" : `${String(app.code)} ${app.message}`);
  const deep: Failure<IoCode> | null = findCause(top);
  console.log(deep === null ? "none" : `${String(deep.code)} ${deep.message}`);
  const raw: Failure<string> | null = findCause(top);
  console.log(raw === null ? "none" : raw.message);
  const net: NetError | null = findCause(top);
  console.log(net === null ? "none" : net.message);
  const self: DbError | null = findCause(db);
  const text: DbError | null = findCause("plain");
  return self !== null && self === db && text === null ? 0 : 1;
};
