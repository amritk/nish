// A loop that stops at `enumCount(k)` keeps its counter below the count, so it
// indexes an array known to hold that many elements with no bounds check, with
// the count written in the test or held in a `const` first. `--deny-panics`
// refuses the case if a check is left.
enum Pace {
  Slow = 3,
  Quick = 9,
  Rush = 27,
}

const written = (pace: Pace): i32 => {
  const table: i32[] = [1, 20, 300];
  let last = 0;
  for (let i = 0; i < enumCount(pace); i += 1) {
    last = table[i];
  }
  return last;
};

const held = (pace: Pace): i32 => {
  const table: i32[] = [4, 50, 600];
  const count = enumCount(pace);
  let last = 0;
  for (let i = 0; i < count; i += 1) {
    last = table[i];
  }
  return last;
};

export const main = (): i32 => {
  console.log(written(Pace.Quick));
  console.log(held(Pace.Rush));
  return 0;
};
