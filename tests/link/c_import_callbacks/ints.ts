/** The `int` in `bytes`: every weight fits in its first, least significant byte. */
export const intAt = (bytes: readonly u8[]): i32 => (bytes.length === 0 ? 0 : toI32(bytes[0]))
