// WP51 stage 3: JavaScript makes a new function each time an arrow is
// evaluated, so a comparison that could see one arrow on both sides is
// refused (`reject_fnref_arrow_identity`). A comparison whose sides cannot
// share an arrow keeps its meaning: an arrow is never `===` a top-level
// function, and a search finds a top-level function by its tag.
type F = (x: i32) => i32;

const plus2 = (x: i32): i32 => x + 2;

export const main = (): void => {
  const fs: F[] = [];
  fs.push((x) => x * 3);
  fs.push(plus2);
  const g: F = plus2;
  console.log(fs.indexOf(g));
  console.log(fs[0] === plus2);
  console.log(fs[1] === plus2);
  console.log(fs[0] !== g);
};
