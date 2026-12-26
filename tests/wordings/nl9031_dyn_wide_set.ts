// NL9031: a call through a `Dyn<I>` whose set holds more than eight classes
// chooses among them at run time where a direct call would not.
import { Dyn } from "nish:dyn";

interface Shape {
  area(): i32;
}

class S0 implements Shape {
  area(): i32 {
    return 0;
  }
}

class S1 implements Shape {
  area(): i32 {
    return 1;
  }
}

class S2 implements Shape {
  area(): i32 {
    return 2;
  }
}

class S3 implements Shape {
  area(): i32 {
    return 3;
  }
}

class S4 implements Shape {
  area(): i32 {
    return 4;
  }
}

class S5 implements Shape {
  area(): i32 {
    return 5;
  }
}

class S6 implements Shape {
  area(): i32 {
    return 6;
  }
}

class S7 implements Shape {
  area(): i32 {
    return 7;
  }
}

class S8 implements Shape {
  area(): i32 {
    return 8;
  }
}

const pick = (k: i32): Dyn<Shape> => {
  if (k === 0) {
    return new S0();
  }
  if (k === 1) {
    return new S1();
  }
  if (k === 2) {
    return new S2();
  }
  if (k === 3) {
    return new S3();
  }
  if (k === 4) {
    return new S4();
  }
  if (k === 5) {
    return new S5();
  }
  if (k === 6) {
    return new S6();
  }
  if (k === 7) {
    return new S7();
  }
  return new S8();
};

export const main = (): i32 => {
  let total = 0;
  for (let k = 0; k < 9; k++) {
    total = total + pick(k).area();
  }
  return total;
};
