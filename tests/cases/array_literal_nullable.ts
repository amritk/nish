// An array literal in a `T[] | null` place takes its element type from the
// array half (#4505), as in a `T[]` one: numbers, objects and `[]`, in an
// argument, an annotation, a return and an assignment.
interface Dot {
  x: f64;
}

const total = (xs: f64[] | null): f64 => {
  if (xs === null) {
    return -1;
  }
  let sum: f64 = 0;
  for (const x of xs) {
    sum = sum + x;
  }
  return sum;
};

const width = (dots: Dot[] | null): i32 => (dots === null ? toI32(0) : toI32(dots.length));

const pick = (some: boolean): f64[] | null => {
  if (some) {
    return [2, 0.25];
  }
  return null;
};

export const main = (): i32 => {
  console.log(`${total([1, 0.5])} ${total([])} ${total(null)}`);
  console.log(`${total(pick(true))} ${total(pick(false))}`);
  console.log(`${width([{ x: 1 }, { x: 0.5 }])} ${width([])}`);
  let later: f64[] | null = null;
  later = [3, 0.125];
  console.log(`${total(later)}`);
  return 0;
};
