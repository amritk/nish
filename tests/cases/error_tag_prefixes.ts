// WP67 S2: a class that implements `Error` and another interface keeps both
// prefixes, and its tag reads the same through either widening.
interface Named {
  readonly name: string;
}

class DbError implements Error, Named {
  readonly name: string = "DbError";
  readonly message: string = "query failed";
  readonly cause: Error | null = null;
}

const asError = (e: Error): string => e.name;
const asNamed = (n: Named): string => n.name;

export const main = (): i32 => {
  const db = new DbError();
  const e: Error = db;
  const n: Named = db;
  console.log(asError(e));
  console.log(asNamed(n));
  return asError(e) === asNamed(n) ? 0 : 1;
};
