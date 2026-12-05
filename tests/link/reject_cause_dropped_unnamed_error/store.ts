// A fallible call whose error is a class that implements `Error`, in its own
// module, so `main.ts` can read one off a `Result` without naming `Error`.
export class StoreError implements Error {
  readonly name: string = "StoreError";
  readonly message: string;
  readonly cause: Error | null;
  readonly status: i32;

  constructor(message: string, status: i32) {
    this.message = message;
    this.cause = null;
    this.status = status;
  }
}

export const openStore = (ok: boolean): Result<i32, StoreError> => {
  return ok ? Ok(1) : Err(new StoreError("store is locked", 5));
};
