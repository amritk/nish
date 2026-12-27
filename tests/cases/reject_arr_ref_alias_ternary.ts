// Either arm of a `c ? a : b` may be the array `qs` names.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const other: P[] = [];
  const qs = ps.length > 0 ? ps : other;
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
