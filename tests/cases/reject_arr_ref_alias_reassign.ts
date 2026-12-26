// `qs` is given `ps` by an assignment rather than its declaration.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  let qs: P[] = [];
  qs = ps;
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
