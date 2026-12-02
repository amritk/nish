// The class that implements `Error` lives here; `main.ts` never names it.
export enum DbCode { Query = "QUERY" }

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null = null;

  constructor(message: string) {
    this.message = message;
  }
}

export const lookup = (key: string): Result<i32, DbError> => {
  if (key === "") {
    return Err(new DbError("empty key"));
  }
  return Ok(key.length);
};
