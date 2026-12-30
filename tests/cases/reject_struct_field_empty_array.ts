// `[]` takes its element type from the field it fills, so a field that is not
// an array gives it none.
interface Bag {
  xs: i32;
}

export const main = (): i32 => {
  const bag: Bag = { xs: [] };
  return bag.xs;
};
