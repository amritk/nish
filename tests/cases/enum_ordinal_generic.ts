// One generic body over two enums: each instance has the count and the
// lowering of its own `K`. `Dir`'s ordinal is its value, `Step`'s a `switch`.
enum Dir {
  Left,
  Right,
}

enum Step {
  Small = 10,
  Medium = 20,
  Large = 40,
}

const place = <K>(key: K): i32 => enumOrdinal(key) * 10 + enumCount(key);

export const main = (): i32 => {
  console.log(place(Dir.Left));
  console.log(place(Dir.Right));
  console.log(place(Step.Small));
  console.log(place(Step.Medium));
  console.log(place(Step.Large));
  return 0;
};
