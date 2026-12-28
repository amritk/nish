// NL2556: The argument of `includes` takes the element class, `Counter`, as its contextual type. A class with methods is made only by `new`.
class Counter {
  n: i32;
  constructor(n: i32) {
    this.n = n;
  }
  get(): i32 {
    return this.n;
  }
}
export const has = (): boolean => {
  const a: Counter[] = [new Counter(1)];
  return a.includes({ n: 5 });
};
