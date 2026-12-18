// WP51 stage 3: `undefined` is the 0 tag, like `null`, so testing a
// `Map.get` result against it compares no function with an arrow and is
// kept, though the map's set holds an arrow (`reject_fnref_arrow_identity`
// is the comparison that could see one arrow on both sides).
type F = (a: i32) => i32;

const twice = (a: i32): i32 => a << 1;

export const main = (): void => {
  const m = new Map<string, F>();
  m.set("a", (a) => a | 1);
  m.set("b", twice);
  const g = m.get("a");
  if (g !== undefined) {
    console.log(g(4));
  }
  const h = m.get("b");
  if (h === undefined) {
    console.log("no b");
  } else {
    console.log(h(4));
  }
  const k = m.get("c");
  console.log(k === undefined);
};
