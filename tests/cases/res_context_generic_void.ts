// WP67: `r.context` in one generic body instantiated at a `Result<void, E>`
// and a `Result<i32, E>`, in both orders, so each instance picks the void or
// the valued template, and under `--emit-ts` the one TypeScript copy is right
// for both.
enum AppCode { Load = "LOAD" }

const relabel = <T>(r: Result<T, string>): Result<T, Failure<AppCode>> => r.context(AppCode.Load, "m");
const relabelToo = <T>(r: Result<T, string>): Result<T, Failure<AppCode>> => r.context(AppCode.Load, "m");
const recoded = <T, C>(r: Result<T, string>, code: C): Result<T, Failure<C>> => r.context(code, "m");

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
