// WP67: a module's own `FailureCode` does not replace the library's. Bare
// `Failure` is still `Failure<FailureCode>` of `std/failure.ts`, and the code a
// one-argument `r.context` gives is the library's `Internal`.
enum FailureCode { Mine = "MINE" }

const parse = (text: string): Result<i32, string> => {
  if (text === "") {
    return Err("empty input");
  }
  return Ok(text.length);
};

const load = (text: string): Result<i32, Failure> => parse(text).context("load failed");

export const main = (): i32 => {
  const r = load("");
  if (!r.ok) {
    console.log(`${r.error.message} (${String(r.error.code)}) <- ${r.error.cause?.message ?? ""}`);
  }
  const own: string = String(FailureCode.Mine);
  console.log(own);
  return 0;
};
