// A local arrow named `enumOrdinal` may shorten the array it is given, so a
// length tested before the call is not known after it.
export const main = (): i32 => {
  const t: i32[] = [1, 2];
  const enumOrdinal = (x: i32[]): i32 => {
    if (x.length > 0) {
      x.pop();
    }
    return 0;
  };
  if (t.length === 2) {
    enumOrdinal(t);
    console.log(t[1]);
  }
  return 0;
};
