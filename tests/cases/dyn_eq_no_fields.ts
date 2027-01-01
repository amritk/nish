// WP60 S2: two `Dyn<Shape>` of different classes are never `===`. Neither
// class has a field, so the speed profile may give both objects one address;
// the tag is what tells them apart.
import { Dyn } from "nish:dyn";

interface Shape {
  sides(): i32;
}

class Triangle implements Shape {
  sides(): i32 {
    return 3;
  }
}

class Square implements Shape {
  sides(): i32 {
    return 4;
  }
}

const same = (a: Dyn<Shape>, b: Dyn<Shape>): boolean => a === b;

const differ = (a: Dyn<Shape>, b: Dyn<Shape>): boolean => a !== b;

export const main = (): void => {
  const a: Dyn<Shape> = new Triangle();
  const b: Dyn<Shape> = new Square();
  console.log(a === b);
  console.log(a !== b);
  console.log(same(a, b));
  console.log(differ(a, b));
  console.log(same(a, a));
  console.log(a.sides() + b.sides());
};
