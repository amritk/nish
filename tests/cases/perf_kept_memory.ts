// A function a loop runs on every pass gives back what it allocates, though
// the loop's passes release nothing (each grows `names`, an array older than
// the pass). Each function answers a number and stores nothing anywhere else,
// so its own scope releases all of it when it returns. Three shapes need that
// scope: a string `let` assigned again, a `Result` `let` assigned from a
// conditional that may hand back the old value, and an array of the function's
// own. `fixed` is the same work with each value its own `const`.
// tests/suite/runtime.js runs each a million times and holds the peak flat.
const relabel = (n: i32): i32 => {
  let s = "none";
  if (n > 2) {
    s = `b${n}`;
  }
  return s.length;
};

const choose = (n: i32): i32 => {
  let r: Result<i32, string> = Ok(n);
  r = n > 5 ? r : Ok(0);
  return r.unwrapOr(-1);
};

const parts = (n: i32): i32 => {
  const xs: string[] = [];
  xs.push(`${n}`);
  return xs.length;
};

const fixed = (n: i32): i32 => {
  const s = n > 2 ? `b${n}` : "none";
  return s.length;
};

export const main = (): void => {
  const names: string[] = [];
  for (let i = 0; i < 1000; i++) {
    names.push(`${relabel(i) + choose(i) + parts(i) + fixed(i)}`);
  }
  console.log(`${names.length} ${names[0]} ${names[999]}`);
};
