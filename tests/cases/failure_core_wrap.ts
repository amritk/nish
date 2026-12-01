// WP67: `e.wrap` and `e.wrapPublic` build a new head whose cause is `e`.
enum AppCode { Load = "LOAD", Show = "SHOW" }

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
  const w = new DbError("db down").wrap(AppCode.Load, "load");
  console.log(`${w.public} ${chain(w)}`);
  const p = w.wrapPublic(AppCode.Show, "Please try again");
  console.log(`${p.public} ${chain(p)}`);
  return 0;
};
