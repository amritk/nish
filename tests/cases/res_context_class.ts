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
  const r = query().context(AppCode.Query, "query failed");
  if (r.ok) {
    return 1;
  }
  console.log(chain(r.error));
  return 0;
};
