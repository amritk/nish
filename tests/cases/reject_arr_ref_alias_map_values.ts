// A walk of a `Map`'s `values()` names what the `Map` holds.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const m = new Map<string, P[]>();
  m.set("k", ps);
  for (const qs of m.values()) {
    const r = ps[0];
    qs.push({ a: 2 });
    return r.a;
  }
  return 0;
};
