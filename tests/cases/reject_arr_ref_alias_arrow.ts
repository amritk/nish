// The arrow pushes through the second name it captures.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const qs = ps;
  const r = ps[0];
  [1, 2].forEach((x: i32) => {
    qs.push({ a: x });
  });
  return r.a;
};
