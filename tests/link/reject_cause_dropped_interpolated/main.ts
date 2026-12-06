// WP67 S6 (NL2851): interpolating `r.error` into a message keeps its text and
// loses the error itself, so it is no cause.
const parse = (text: string): Result<i32, string> => {
  return text === "1" ? Ok(1) : Err(`not a number: ${text}`);
};

const load = (text: string): Result<i32, string> => {
  const r = parse(text);
  if (r.isErr()) {
    return Err(`cannot read the count: ${r.error}`);
  }
  return Ok(r.value);
};

export const main = (): i32 => {
  return load("1").unwrapOr(0);
};
