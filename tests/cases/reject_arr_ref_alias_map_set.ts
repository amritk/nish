// After `m.set(k, ps)`, what `m.get` answers is a second name for `ps`.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const m = new Map<string, P[]>();
  m.set("k", ps);
  const qs = m.get("k");
  if (qs === undefined) {
    return 1;
  }
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
