// WP67 S2: an `Error` implementer's `name` holds the address of its class's
// own constant, `@.errname.<Class>`, so two classes never share one; a class
// that does not implement `Error` keeps a plain string constant.
class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null = null;

  constructor(message: string) {
    this.message = message;
  }
}

class NetError implements Error {
  readonly name: string = "NetError";
  readonly message: string;
  readonly cause: Error | null;

  constructor(message: string, cause: Error | null) {
    this.message = message;
    this.cause = cause;
  }
}

// Not an error class: its `name` is an ordinary string field.
class Person {
  readonly name: string = "DbError";
}

const show = (e: Error): string => `${e.name}: ${e.message}`;

export const main = (): i32 => {
  const db = new DbError("query failed");
  const net: Error = new NetError("reset", db);
  console.log(show(db));
  console.log(show(net));
  console.log(show(new Error("plain")));
  console.log(new Person().name);
  return 0;
};
