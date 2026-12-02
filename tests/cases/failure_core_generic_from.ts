// WP67: one generic body that calls `Failure.from` is checked once per
// instantiation, and each picks its own template, so a text cause and then an
// object cause (and the reverse) both compile.
enum AppCode {
  Load = "LOAD",
}

enum IoCode {
  Missing = "ENOENT",
}

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null = null;
  constructor(message: string) {
    this.message = message;
  }
}

const head = <E>(why: E): Failure<AppCode> => Failure.from(why, AppCode.Load, "cannot load");
const headToo = <E>(why: E): Failure<AppCode> => Failure.from(why, AppCode.Load, "cannot load");

const shown = (f: Failure<AppCode>): string => {
  const c = f.cause;
  if (c === null) {
    return `${String(f.code)} ${f.message}`;
  }
  return `${String(f.code)} ${f.message} <- ${c.message}`;
};

export const main = (): i32 => {
  // A text error, then an object, then an enum.
  console.log(shown(head("disk full")));
  console.log(shown(head(new DbError("no row"))));
  console.log(shown(head(IoCode.Missing)));
  // An object, then a text error, then an enum.
  console.log(shown(headToo(new DbError("no row"))));
  console.log(shown(headToo("disk full")));
  console.log(shown(headToo(IoCode.Missing)));
  return 0;
};
