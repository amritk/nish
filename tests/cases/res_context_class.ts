// WP67: `r.context` on a class that implements `Error` keeps the instance.
enum AppCode { Query = "QUERY" }

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null = null;
  readonly code: i32;

  constructor(message: string, code: i32) {
    this.message = message;
    this.code = code;
  }
}

const query = (): Result<i32, DbError> => Err(new DbError("locked", 5));

// One step through the head's own typed `cause`: lib types an `Error`'s
// `cause` as `unknown`, so a walk past it waits for S3's `errorChain`.
const chain = <C>(f: Failure<C>): string => {
  const c = f.cause;
  return c === null ? `${f.name}: ${f.message}` : `${f.name}: ${f.message} <- ${c.name}: ${c.message}`;
};

export const main = (): i32 => {
  const r = query().context(AppCode.Query, "query failed");
  if (r.ok) {
    return 1;
  }
  console.log(chain(r.error));
  return 0;
};
