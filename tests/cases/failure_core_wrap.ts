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

// One step through the head's own typed `cause`: lib types an `Error`'s
// `cause` as `unknown`, so a walk past it waits for S3's `errorChain`.
const chain = <C>(f: Failure<C>): string => {
  const c = f.cause;
  return c === null ? `${f.name}: ${f.message}` : `${f.name}: ${f.message} <- ${c.name}: ${c.message}`;
};

export const main = (): i32 => {
  const w = new DbError("db down").wrap(AppCode.Load, "load");
  console.log(`${w.public} ${chain(w)}`);
  const p = w.wrapPublic(AppCode.Show, "Please try again");
  // `p`'s cause is `w` itself, so its chain goes on as `w`'s does.
  console.log(`${p.public} ${p.name}: ${p.message} <- ${chain(w)}`);
  const c = p.cause;
  if (c === null) {
    return 1;
  }
  const head: Error = w;
  return c === head ? 0 : 2;
};
