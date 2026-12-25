// Hex in for the ML-DSA test programs. Lowercase only, and no validation: every
// string it reads is a literal in these programs.

/** The value of one lowercase hex digit. */
const hexNibble = (code: u32): u32 => (code <= 57 ? code - 48 : code - 87);

/** Lowercase hex, two digits a byte, into bytes. */
export const fromHex = (text: string): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < toI32(text.length) - 1; i += 2) {
    const high: u32 = hexNibble(toU32(text.charCodeAt(i)));
    out.push(toU8((high << 4) | hexNibble(toU32(text.charCodeAt(i + 1)))));
  }
  return out;
};
