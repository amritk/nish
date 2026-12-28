// WP32 S5 (docs/wp32-map.md §9.1): a write between the `get` and the `set` that
// would fuse into one probe, `++` here. An increment is a statement (WP110 S2),
// so the value of a `set` never holds one and the call is refused.
const step = (m: Map<string, number>, k: string, i: number): number => {
  let at = i;
  m.set(k, (m.get(k) ?? 0) + at++);
  return at;
};

export const main = (): i32 => {
  const m = new Map<string, number>();
  const a = step(m, "a", 5);
  const b = step(m, "a", a);
  console.log(`${m.get("a") ?? -1} ${a} ${b}`);
  return 0;
};
