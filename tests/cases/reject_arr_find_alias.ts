// `qs` is a second name for `ps`, so its `push` may move the element `find` answered.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const qs = ps;
  const r = ps.find((p) => p.a === 1);
  qs.push({ a: 2 });
  return r === undefined ? 0 : r.a;
};
