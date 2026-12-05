// WP67 S6 (NL2851): the `else` of `if (r.isOk())` is `r`'s error arm, so a new
// error built there without `r.error` as its cause drops the failure.
const parse = (text: string): Result<i32, string> => {
  return text === "1" ? Ok(1) : Err(`not a number: ${text}`);
};

const load = (text: string): Result<i32, Error> => {
  const r = parse(text);
  if (r.isOk()) {
    return Ok(r.value);
  } else {
    return Err(new Error("cannot read the count"));
  }
};

export const main = (): i32 => {
  return load("1").unwrapOr(0);
};
