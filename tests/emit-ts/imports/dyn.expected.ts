// `nish:dyn`'s `Dyn<I>` is `I` to TypeScript: `--emit-ts` writes its import
// as a local `type Dyn<I> = I`, which type stripping erases, and `===` on
// two compares the objects as the native build does.
import { checkedMul } from "nish/runtime"
import type { i32 } from "nish/runtime"
type Dyn<I> = I;

interface Shape {
  area(): i32;
}

class Square implements Shape {
  side: i32;
  constructor(side: i32) {
    this.side = side;
  }
  area(): i32 {
    return checkedMul(this.side, this.side);
  }
}

class Rect implements Shape {
  w: i32;
  h: i32;
  constructor(w: i32, h: i32) {
    this.w = w;
    this.h = h;
  }
  area(): i32 {
    return checkedMul(this.w, this.h);
  }
}

const pick = (wide: boolean, s: Square, r: Rect): Dyn<Shape> => {
  if (wide) {
    return r;
  }
  return s;
};

export const main = (): void => {
  const s = new Square(3);
  const twin = new Square(3);
  const r = new Rect(2, 5);
  const a: Dyn<Shape> = pick(false, s, r);
  const b: Dyn<Shape> = pick(false, s, r);
  const c: Dyn<Shape> = pick(true, s, r);
  const d: Dyn<Shape> = pick(false, twin, r);
  console.log(a === b);
  console.log(a === c);
  console.log(a !== c);
  console.log(a === d);
  console.log(a !== b);
};
