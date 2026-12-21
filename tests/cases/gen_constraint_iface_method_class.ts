// WP60 S1: gen_constraint_iface_method with the class as the constraint. A
// `tests/run.js` check holds the two programs' IR equal.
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

const twice = <T extends Tally>(c: T): i32 => {
  c.bump();
  return c.bump();
};

export const test = (): number => twice(new Tally(40));
