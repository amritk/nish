// `qs` is a second name for `ps`, so its `push` may move what `r` refers to.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const qs = ps;
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
