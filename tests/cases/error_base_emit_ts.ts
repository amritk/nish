// WP67: under --emit-ts `new Error` is the platform's own and a user
// implementer stays a plain class; the differential runs this both ways.
class ParseError implements Error {
  readonly name: string = "ParseError";
  readonly message: string;
  readonly cause: Error | null;
  readonly offset: i32;

  constructor(message: string, offset: i32, cause: Error | null) {
    this.message = message;
    this.offset = offset;
    this.cause = cause;
  }
}

const parse = (text: string): Result<i32, ParseError> => {
  if (text.length === 0) {
    return Err(new ParseError("empty input", 0, new Error("nothing read")));
  }
  return Ok(text.length);
};

export const main = (): i32 => {
  const r = parse("");
  if (r.ok) {
    return 1;
  }
  const e: Error = r.error;
  // `ParseError`'s own typed `cause`: lib types an `Error`'s as `unknown`.
  const c = r.error.cause;
  console.log(`${e.name} at ${r.error.offset}: ${e.message}`);
  console.log(c === null ? "none" : `${c.name}: ${c.message}`);
  return 0;
};
