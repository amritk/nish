// The negative of arr_bounds_counter_per_pass: a counter raised twice on one
// pass moves by up to two a pass, so 2^31 - 2 passes could carry it past the
// `i32` range, and the `+ 1` after the loop keeps its overflow check. The
// increments inside the loop keep theirs too, since nothing bounds the count.
export const twice = (path: u8[], limit: i32): i32 => {
  let count: i32 = 0;
  let end: i32 = 1;
  while (end < limit) {
    if (end >= path.length) {
      break;
    }
    if (toI32(path[end]) === 47) {
      count = count + 1;
      count = count + 1;
    }
    end += 1;
  }
  return count + 1;
};

export const main = (): number => {
  const path: u8[] = [47, 97, 47, 98, 99, 47, 100];
  console.log(`${twice(path, 7)}`);
  return 0;
};
