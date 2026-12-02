// WP67: a class that implements `Error` starts with its prefix, `name`,
// `message` and `cause`, and keeps fields of its own after it.
class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null = null;
  readonly table: string;

  constructor(message: string, table: string) {
    this.message = message;
    this.table = table;
  }
}

export const main = (): i32 => {
  const e = new DbError("row missing", "users");
  console.log(`${e.name}: ${e.message} in ${e.table}`);
  return 0;
};
