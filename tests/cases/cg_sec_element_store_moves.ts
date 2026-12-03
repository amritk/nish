// A field store into an inline element, `this.ps[0].x = this.grow()`, named
// its element before the right side ran and wrote through that address after
// it. `grow` pushes until the elements move to a new block, and the store
// wrote 7 into the block `realloc` had freed: a use after free, and `ps[0].x`
// read 1. The store now takes its element's address again after the right
// side, from the array as it is then, so `grown` reads 7 as JavaScript does.
// `drain` empties the array: JavaScript's store lands in an object that is no
// longer in it, so nothing the program can read changes, and the store is
// skipped rather than written past the end. `shift` adds through `+=`, which
// reads the old field before the right side runs and stores after.
// `ps.pop().x = v` names an element the pop took out, whose slot a push in
// the right side fills again or a move frees: the store wrote 7 over the
// element `refill` pushed, where JavaScript's lands in the popped object and
// `refill`'s keeps its 3. That store is not made.
// The same store with the push visible at the site, `ps[0].x = grow(ps)`, is
// refused (NL2848). docs/security/codegen.md, CG-14.
interface P {
  x: i32;
  y: i32;
}

class Bag {
  ps: P[];
  constructor() {
    this.ps = [{ x: 1, y: 1 }];
  }
  grow(): i32 {
    let k = 0;
    while (k < 1000) {
      const p: P = { x: k, y: k };
      this.ps.push(p);
      k = k + 1;
    }
    return 7;
  }
  drain(): i32 {
    while (this.ps.length > 0) {
      this.ps.pop();
    }
    return 9;
  }
  grown(): i32 {
    this.ps[0].x = this.grow();
    return this.ps[0].x * 10000 + this.ps.length;
  }
  shift(): i32 {
    this.ps[0].y += this.grow();
    return this.ps[0].y;
  }
  refill(): i32 {
    const p: P = { x: 3, y: 3 };
    this.ps.push(p);
    return 7;
  }
  popped(): i32 {
    this.ps.pop().x = this.refill();
    const refilled = this.ps[0].x;
    this.ps.pop().y += this.grow();
    return refilled * 10000 + this.ps[0].y * 10 + this.ps.length;
  }
  drained(): i32 {
    this.ps[0].x = this.drain();
    return this.ps.length;
  }
}

export const main = (): number => {
  console.log(`${new Bag().grown()} ${new Bag().shift()} ${new Bag().drained()} ${new Bag().popped()}`);
  return 0;
};
