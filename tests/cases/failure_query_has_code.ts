// WP67 S2: `e.hasCode(code)` asks whether the head or a `Failure` further down
// its cause chain has a code whose text is `code`. A class, string or enum
// error with no `Failure` in its chain answers `false`.
enum AppCode { NotFound = "NOT_FOUND", Load = "LOAD" }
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
  const top = Failure.from(db, AppCode.Load, "load failed");
  console.log(`${top.hasCode("LOAD")} ${top.hasCode("ENOENT")} ${top.hasCode("NOT_FOUND")}`);
  console.log(`${db.hasCode("ENOENT")} ${new DbError("alone", null).hasCode("ENOENT")}`);
  console.log(`${"plain".hasCode("plain")} ${AppCode.NotFound.hasCode("NOT_FOUND")}`);
  const raw = Failure.public("RAW", "raw text");
  return raw.hasCode("RAW") ? 0 : 1;
};
