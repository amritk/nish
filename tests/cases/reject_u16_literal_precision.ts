// A narrow unsigned literal past 2^53 with no exponent is refused for the
// width it leaves, as one just past 65535 is, not for a rounded double.
export const run = (): u16 => {
  const z: u16 = 90071992547409930;
  return z;
};
