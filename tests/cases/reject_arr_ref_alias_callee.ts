// The callee may push to the array it is handed under its second name.
interface P {
  a: i32;
}
const grow = (xs: P[]): void => {
  xs.push({ a: 3 });
};

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const qs = ps;
  const r = ps[0];
  grow(qs);
  return r.a;
};
