// WP105 S1: the accumulator of `reduce` is a number or a boolean. A string or
// an array would be copied whole at every element.
export const main = (): i32 => {
  const xs: i32[] = [3, 1, 2];
  const text = xs.reduce((acc, x) => `${acc}${x}`, "");
  const none: i32[] = [];
  const copied = xs.reduce((acc, x) => acc, none);
  return text.length + copied.length;
};
