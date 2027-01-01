import { http1IsOws, http1IsTokenByte, http1IsValueByte } from "nish/net/http1-codec"

const isAlnum = (c: i32): boolean => (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)

/** RFC 9110 §5.6.2: "!" / "#" / "$" / "%" / "&" / "'" / "*" / "+" / "-" / "." / "^" / "_" / "`" / "|" / "~" / DIGIT / ALPHA. */
export const tokenBytesAreRfc9110 = (c: i32): boolean =>
  http1IsTokenByte(c) ===
  (isAlnum(c) ||
    c === 33 ||
    (c >= 35 && c <= 39) ||
    c === 42 ||
    c === 43 ||
    c === 45 ||
    c === 46 ||
    c === 94 ||
    c === 95 ||
    c === 96 ||
    c === 124 ||
    c === 126)

export const valueBytesHoldNoControl = (c: integer<0, 255>): boolean =>
  http1IsValueByte(c) === (c === 9 || (c >= 32 && c <= 126) || c >= 128)

export const owsIsSpaceOrTab = (c: i32): boolean => http1IsOws(c) === (c === 9 || c === 32)
