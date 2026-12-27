// The element is read before the `push` grows the array it is in.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const qs = ps;
  qs.push(ps[0]);
  return ps.length;
};
