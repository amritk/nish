// WP67 S3: `errorChain(e)` renders `e`'s cause chain one line per link, head
// first: a `Failure` as `CODE: message (location)`, any other error as
// `name: message`. `errorText(e)` joins the lines with `caused by: `.
enum AppCode { NotFound = "NOT_FOUND" }
enum IoCode { Missing = "ENOENT" }

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null;

  constructor(message: string, cause: Error | null) {
    this.message = message;
    this.cause = cause;
  }
}

export const main = (): i32 => {
  const io = Failure.internal(IoCode.Missing, "no file");
  const db = new DbError("query failed", io);
  const top = Failure.from(db, AppCode.NotFound, "user missing");
  for (const line of errorChain(top)) {
    console.log(line);
  }
  console.log(errorText(db));
  const plain = new Error("bare");
  console.log(errorText(plain));
  return errorChain(top).length === 3 ? 0 : 1;
};
