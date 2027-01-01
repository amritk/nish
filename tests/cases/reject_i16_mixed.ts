// An i16 and a u16 have one size and do not mix; convert one of them.
const f = (a: i16, b: u16): i16 => {
  return a + b
}
