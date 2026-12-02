// WP67: `Failure.from` over a class that implements `Error` keeps it,
// widened, as the cause.
enum AppCode { Query = "QUERY" }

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
const chain = <C>(f: Failure<C>): string => {
  const c = f.cause;
  return c === null ? `${f.name}: ${f.message}` : `${f.name}: ${f.message} <- ${c.name}: ${c.message}`;
};

export const main = (): i32 => {
  const f = Failure.from(new DbError("deadlock"), AppCode.Query, "query failed");
  console.log(chain(f));
  console.log(f.public);
  return 0;
};
