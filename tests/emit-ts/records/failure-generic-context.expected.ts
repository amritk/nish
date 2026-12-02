// WP67: `r.context` in one generic body instantiated at a `Result<void, E>`
// and a `Result<i32, E>`, in both orders, so each instance picks the void or
// the valued template, and under `--emit-ts` the one TypeScript copy is right
// for both.
import { Result, Ok, Err } from "nish/runtime"
import type { i32 } from "nish/runtime"
import { type Failure, failureWrap, type Error } from "./nish/failure.ts"
const AppCode = { Load: "LOAD" } as const;
type AppCode = (typeof AppCode)[keyof typeof AppCode];

const relabel = <T>(r: Result<T, string>): Result<T, Failure<AppCode>> => (<T, E, C>(r: Result<T, E>, c: C, m: string, s: boolean, l: string): Result<T, Failure<C>> => r.isErr() ? Err(failureWrap(r.error as unknown as Error, c, m, s, l)) : Ok(r.value as T))(r, AppCode.Load, "m", false, "tests/emit-ts/records/failure-generic-context.ts:7:75");
const relabelToo = <T>(r: Result<T, string>): Result<T, Failure<AppCode>> => (<T, E, C>(r: Result<T, E>, c: C, m: string, s: boolean, l: string): Result<T, Failure<C>> => r.isErr() ? Err(failureWrap(r.error as unknown as Error, c, m, s, l)) : Ok(r.value as T))(r, AppCode.Load, "m", false, "tests/emit-ts/records/failure-generic-context.ts:8:78");
const recoded = <T, C>(r: Result<T, string>, code: C): Result<T, Failure<C>> => (<T, E, C>(r: Result<T, E>, c: C, m: string, s: boolean, l: string): Result<T, Failure<C>> => r.isErr() ? Err(failureWrap(r.error as unknown as Error, c, m, s, l)) : Ok(r.value as T))(r, code, "m", false, "tests/emit-ts/records/failure-generic-context.ts:9:81");

const one = (): Result<i32, string> => Ok(5);
const none = (): Result<void, string> => Ok();
const bad = (): Result<i32, string> => Err("boom");
const badVoid = (): Result<void, string> => Err("gone");

const said = <T>(r: Result<T, Failure<AppCode>>): string => {
  if (r.ok) {
    return "ok";
  }
  const c = r.error.cause;
  return `${String(r.error.code)} ${r.error.message} <- ${c === null ? "none" : c.message}`;
};

export const main = (): i32 => {
  // Valued, then void.
  const a = relabel(one());
  const b = relabel(none());
  const c = relabel(bad());
  if (a.ok) {
    console.log(a.value);
  }
  if (b.ok) {
    console.log("b ok");
  }
  console.log(said(c));
  // Void, then valued.
  console.log(said(relabelToo(badVoid())));
  console.log(said(relabelToo(none())));
  const d = relabelToo(one());
  if (d.ok) {
    console.log(d.value);
  }
  console.log(said(relabelToo(bad())));
  // A type-parameter code at void and valued results.
  console.log(said(recoded(badVoid(), AppCode.Load)));
  const e = recoded(bad(), "RAW");
  console.log(e.ok ? "ok" : e.error.code);
  return 0;
};
