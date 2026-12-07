// An integer literal passed to a method's u8 parameter takes u8, so one past
// u8's range is refused at compile time, as a function's argument is.
class Pixel {
  r: u8 = 0;
  red(v: u8): void {
    this.r = v;
  }
}

export const main = (): i32 => {
  const p = new Pixel();
  p.red(300);
  return toI32(p.r);
};
