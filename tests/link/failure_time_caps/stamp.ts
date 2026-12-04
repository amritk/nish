// The stamp lives in its own module, so the caps report witnesses `clock`
// across an import as well as through `std/failure.ts`.
export enum AppCode {
  Load = "LOAD",
}

export const stamp = (f: Failure<AppCode>): Failure<AppCode> => f.withTime()
