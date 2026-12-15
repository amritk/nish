// An i64 module constant spelled with an exponent past 2^53 is already a
// rounded double (#267), and one spelled with digits is read exactly, so past
// the i64 range it does not fit. These used to fold `1e19` as a refusal in the
// wrong words and `99999999999999999999` as wrapped bits.
export const E: i64 = 1e19
export const D: i64 = 99999999999999999999
