// WP67 S6 (NL2851): a drop under an inner local that shadows `r` is still
// refused, but `--json` offers no `r.context(...)` fix: written there, its
// `r` would name the inner local, not the narrowed one.
enum AppCode {
  Parse = "PARSE",
}

const parse = (text: string): Result<i32, string> => {
  return text === "1" ? Ok(1) : Err(`not a number: ${text}`);
};

const load = (text: string): Result<i32, Failure<AppCode>> => {
  const r = parse(text);
  if (r.isErr()) {
    {
      const r = text.length;
      if (r > 0) {
        return Err(Failure.internal(AppCode.Parse, "cannot read the count"));
      }
    }
    return Err(Failure.internal(AppCode.Parse, "empty"));
  }
  return Ok(r.value);
};

export const main = (): i32 => {
  return load("1").unwrapOr(0);
};
