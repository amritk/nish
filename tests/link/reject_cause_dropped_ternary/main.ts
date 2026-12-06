// WP67 S6 (NL2851): a ternary's `false` arm is `r`'s error arm when its test
// is `r.isOk()`, and a concise arrow body is a `return`.
const parse = (text: string): Result<i32, string> => {
  return text === "1" ? Ok(1) : Err(`not a number: ${text}`);
};

const twice = (r: Result<i32, string>): Result<i32, string> => (r.isOk() ? Ok(r.value * 2) : Err("no count"));

export const main = (): i32 => {
  return twice(parse("1")).unwrapOr(0);
};
