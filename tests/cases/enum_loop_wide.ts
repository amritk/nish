// An enum of more than 32 members compiles where `tsc` accepts it, whichever
// word of its set a member is in: a member stored on the way out of the loop, or
// one a `switch` or a test leaves.
enum Wide {
  M0,
  M1,
  M2,
  M3,
  M4,
  M5,
  M6,
  M7,
  M8,
  M9,
  M10,
  M11,
  M12,
  M13,
  M14,
  M15,
  M16,
  M17,
  M18,
  M19,
  M20,
  M21,
  M22,
  M23,
  M24,
  M25,
  M26,
  M27,
  M28,
  M29,
  M30,
  M31,
  M32,
  M33,
  M34,
}

const stored = (n: i32): boolean => {
  let w: Wide = Wide.M0;
  let i = 0;
  while (i < n) {
    w = Wide.M1;
    w = Wide.M34;
    i++;
  }
  return w === Wide.M34;
};

const carried = (n: i32): i32 => {
  let w: Wide = Wide.M33;
  let seen = 0;
  for (let i = 0; i < n; i++) {
    switch (w) {
      case Wide.M33:
        w = Wide.M2;
        break;
      case Wide.M2:
        w = Wide.M34;
        break;
      default:
        seen++;
        w = Wide.M33;
        break;
    }
  }
  return w === Wide.M2 ? seen + 10 : seen;
};

export const main = (): void => {
  console.log(stored(2));
  console.log(carried(4));
};
