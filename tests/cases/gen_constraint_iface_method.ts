// WP60 S1: a call through `T extends Counter`, where `Counter` is an interface
// that declares `bump`, is the same direct `call` as through the class itself
// (gen_constraint_iface_method_class): the IR of the two is identical.
interface Counter {
  bump(): i32;
}

class Tally implements Counter {
  count: i32;

  constructor(start: i32) {
    this.count = start;
  }

  bump(): i32 {
    this.count = this.count + 1;
    return this.count;
  }
}

const twice = <T extends Counter>(c: T): i32 => {
  c.bump();
  return c.bump();
};

export const test = (): number => twice(new Tally(40));
