// WP67 S6 (NL2851): a helper handed the narrowed error is not one of the
// kept forms, whether it drops the error (`mk`) or keeps it (`toDbError`):
// the guard reads the return, not the helper's body.
class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null;

  constructor(message: string, cause: Error | null) {
    this.message = message;
    this.cause = cause;
  }
}

const readCount = (ok: boolean): Result<i32, Error> => {
  return ok ? Ok(1) : Err(new Error("disk gone"));
};

const mk = (e: Error): Error => new Error("cannot load");

const toDbError = (e: Error): DbError => new DbError("query failed", e);

const dropped = (ok: boolean): Result<i32, Error> => {
  const r = readCount(ok);
  if (r.isErr()) {
    return Err(mk(r.error));
  }
  return Ok(r.value);
};

const viaHelper = (ok: boolean): Result<i32, DbError> => {
  const r = readCount(ok);
  if (r.isErr()) {
    return Err(toDbError(r.error));
  }
  return Ok(r.value);
};

export const main = (): i32 => {
  return dropped(true).unwrapOr(0) + viaHelper(true).unwrapOr(0);
};
