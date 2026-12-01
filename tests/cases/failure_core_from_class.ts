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

const chain = (e: Error): string => {
  const parts: string[] = [`${e.name}: ${e.message}`];
  let c = e.cause;
  while (c !== null) {
    parts.push(`${c.name}: ${c.message}`);
    c = c.cause;
  }
  return parts.join(" <- ");
};

export const main = (): i32 => {
  const f = Failure.from(new DbError("deadlock"), AppCode.Query, "query failed");
  console.log(chain(f));
  console.log(f.public);
  return 0;
};
