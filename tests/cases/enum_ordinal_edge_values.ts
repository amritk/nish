// An enum of one value has one ordinal, 0, whether that value is 0 or not, and
// a `switch` label can be negative, down to the least `i32`.
enum Only {
  One = 7,
}

enum Offset {
  Here = 0,
  Back = -1,
  Least = -2147483648,
  Most = 2147483647,
}

const only = (value: Only): i32 => enumOrdinal(value);

const offset = (value: Offset): i32 => enumOrdinal(value);

export const main = (): i32 => {
  console.log(only(Only.One));
  console.log(enumCount(Only.One));
  const offsets: Offset[] = [Offset.Here, Offset.Back, Offset.Least, Offset.Most];
  for (const value of offsets) {
    console.log(offset(value));
  }
  console.log(enumCount(Offset.Here));
  return 0;
};
