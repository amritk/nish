// NL9028: a Map key concatenated on every pass of a loop, allocated and then
// hashed character by character for each lookup.
export const pairs = (m: Map<string, i32>, a: string[], b: string[]): i32 => {
  let n = 0;
  for (const x of a) {
    for (const y of b) {
      n += m.get(x + ":" + y) ?? 0;
    }
  }
  return n;
};
