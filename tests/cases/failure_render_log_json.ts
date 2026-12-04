// WP67 S3: `e.toLogJson()` is one line of JSON for a log: the head's members
// in a fixed order, `context` keys in order with a repeated key an array, and
// a `cause` array of the links below it, a non-`Failure` link as its `name`
// and `message`. Text is JSON-quoted.
enum AppCode { NotFound = "NOT_FOUND" }
enum IoCode { Missing = "ENOENT" }

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string = "said \"no\"";
  readonly cause: Error | null;

  constructor(cause: Error | null) {
    this.cause = cause;
  }
}

export const main = (): i32 => {
  const io = Failure.internal(IoCode.Missing, "no\nfile").withContext("path", "/tmp/x");
  const top = Failure.from(new DbError(io), AppCode.NotFound, "user missing")
    .withContext("user", "43")
    .withContext("table", "users")
    .withContext("user", "44");
  console.log(top.toLogJson());
  const bare = Failure.public(AppCode.NotFound, "gone");
  console.log(bare.toLogJson());
  const stamped = bare.withTime();
  const timed = stamped.toLogJson();
  const at = timed.indexOf("\"time\":\"");
  const stamp = at < 0 ? "" : timed.substring(at, timed.length).substring(8, 32);
  console.log(`${stamp.substring(4, 4 + 1)}${stamp.substring(10, 10 + 1)}${stamp.substring(19, 19 + 1)}${stamp.substring(23, 23 + 1)}`);
  return timed.indexOf("\"location\"") < at && at < timed.indexOf("\"context\"") ? 0 : 1;
};
