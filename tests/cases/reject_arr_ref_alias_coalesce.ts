// Either side of an `a ?? b` may be the array `qs` names.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const maybe: P[] | null = ps.length > 0 ? ps : null;
  const other: P[] = [];
  const qs = maybe ?? other;
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
