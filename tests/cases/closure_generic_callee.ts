// WP93 S4: a generic function may be handed a closure and call it. The arrow
// is written in a plain function, so it captures; only an arrow written in
// the generic body itself is refused (NL2731).
type Derive<C, T> = (ctx: C) => T;

const apply = <T>(f: (x: T) => T, x: T): T => f(x);

const derive = <C, T>(d: Derive<C, T>, ctx: C): T => d(ctx);

export const main = (): i32 => {
  const k = 5;
  const add = (x: i32): i32 => (x < 1000 && x > -1000 ? x + k : 0);
  console.log(`${apply(add, 3)}`);
  const s = "!";
  console.log(apply((t: string): string => `${t}${s}`, "hi"));
  const n = 2;
  const label = (x: i32): string => `${x}x${n}`;
  console.log(derive(label, 7));
  return 0;
};
