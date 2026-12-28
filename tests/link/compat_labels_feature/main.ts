// A dialect without `labels` refuses a label like the strict one does, and the
// refusal names the feature that admits it.
export const main = (): i32 => {
  let n: i32 = 0;
  outer: for (let i: i32 = 0; i < 3; i++) {
    for (let j: i32 = 0; j < 3; j++) {
      if (j === 1) {
        continue outer;
      }
      n = n + 1;
    }
  }
  return n - 3;
};
