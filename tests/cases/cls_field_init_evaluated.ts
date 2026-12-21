// A field initializer that is not a literal runs in the constructor, in
// declaration order, before the constructor's own body.
// Module storage: each initializer that runs appends its digit to `order[0]`.
const order = new Array<i32>(1);

const mark = (tag: i32, value: i32): i32 => {
  order[0] = order[0] * 10 + tag;
  return value;
};

class Counter {
  first: i32 = mark(1, 1);
  counts: Map<string, i32> = new Map<string, i32>();
  slots: i32[] = new Array<i32>(4);
  seen: i32[] = [7, 8];
  second: i32 = mark(2, this_free());
  label: string;

  constructor(label: string) {
    order[0] = order[0] * 10 + 3;
    this.label = label;
  }
}

const this_free = (): i32 => 2;

// No constructor: the implied one runs the initializers.
class Bag {
  items: string[] = ["x"];
  size: i32 = mark(4, 3);
}

class Box<T> {
  value: T;
  history: T[] = new Array<T>(0);

  constructor(value: T) {
    this.value = value;
    this.history.push(value);
  }
}

export const main = (): i32 => {
  const c = new Counter("k");
  c.counts.set("one", 1);
  console.log(order[0]);
  console.log(c.first + c.second);
  console.log(c.counts.get("one") ?? 0);
  console.log(c.slots.length);
  console.log(c.seen[1]);
  console.log(c.label);
  const b = new Bag();
  console.log(b.items[0]);
  console.log(b.size);
  console.log(order[0]);
  const x = new Box<i32>(5);
  console.log(x.history.length);
  return 0;
};
