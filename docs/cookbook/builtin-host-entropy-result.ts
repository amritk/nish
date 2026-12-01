// The answer is a `Result<u8[], i32>`: `Ok` holds the array it was handed, not
// a copy, and `Err` the source's errno (22 past 65,536 bytes). The call never
// exits, so a caller held to no panic turns a failing source into its own `Err`.
export const nonce = (bytes: u8[]): Result<i32, string> => {
  const filled = crypto.getRandomValues(bytes)
  if (filled.isErr()) {
    return Err(`no entropy: errno ${filled.error}`)
  }
  return Ok(filled.value.length)
}
