// `sort` answers the array it sorted.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const qs = ps.sort((x: P, y: P): i32 => x.a - y.a);
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
