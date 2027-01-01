// An enum of more than 32 members is followed through a loop as a narrow one is:
// after the loop `w` holds `Wide.M0` or `Wide.M34`, never the `Wide.M33` the
// body stores first.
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

const f = (n: i32): boolean => {
  let w: Wide = Wide.M0;
  let i = 0;
  while (i < n) {
    w = Wide.M33;
    w = Wide.M34;
    i++;
  }
  return w === Wide.M33;
};

export const main = (): void => {
  console.log(f(2));
};
