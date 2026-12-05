// The errors and fallible calls `main.ts` narrows, in their own module so
// the program links across one.
export enum AppCode {
  Load = "LOAD",
}

export class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null;

  constructor(message: string, cause: Error | null) {
    this.message = message;
    this.cause = cause;
  }
}

export const readCount = (ok: boolean): Result<i32, Error> => {
  return ok ? Ok(1) : Err(new Error("disk gone"));
};

export const parseCount = (ok: boolean): Result<i32, string> => {
  return ok ? Ok(1) : Err("not a number");
};

export const readCode = (ok: boolean): Result<i32, AppCode> => {
  return ok ? Ok(1) : Err(AppCode.Load);
};

export const fail = (ok: boolean): Result<i32, Failure<AppCode>> => {
  return ok ? Ok(1) : Err(Failure.internal(AppCode.Load, "no row"));
};
