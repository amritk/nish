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
  const root = new Error("connection reset");
  const db = new DbError("query failed", root);
  const top: Error = new Error("load failed", { cause: db });
  console.log(chain(db));
  console.log(chain(top));
  return 0;
};
