// A conversion in a constant table's element must convert to the element type:
// a `u32` is not an `i32` element, though its value would fit.
const XS: readonly i32[] = [1, toU32(2)];

export const main = (): void => {
  console.log(XS[0]);
};
