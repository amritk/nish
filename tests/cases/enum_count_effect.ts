// `enumCount` answers from its argument's type, and the argument is still
// evaluated: the call in it runs, and its value is dropped.
enum Fruit {
  Apple = 3,
  Pear = 6,
}

const pick = (): Fruit => {
  console.log("picked");
  return Fruit.Pear;
};

export const main = (): i32 => {
  console.log(enumCount(pick()));
  return 0;
};
