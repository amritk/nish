// `crypto.getRandomValues` answers a `Result<u8[], i32>` and never exits, so
// it is no panic site: a package held to the no-panic default builds a fill
// through it and hands a failing source on as its own `Err`. `Ok` holds the
// array the call was handed, not a copy.
export const key = (bytes: u8[]): Result<u8[], string> => {
  const filled = crypto.getRandomValues(bytes);
  if (filled.isErr()) {
    return Err(`no entropy: errno ${filled.error}`);
  }
  return Ok(filled.value);
};
