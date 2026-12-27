// What a `Map` may hold, bound to a second name before either is tested.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const m = new Map<string, P[]>();
  m.set("k", ps);
  const got = m.get("k");
  const two = got;
  if (got === undefined || two === undefined) {
    return 1;
  }
  const r = got[0];
  two.push({ a: 2 });
  return r.a;
};
