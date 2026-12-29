// A class `Base` whose constructor multiplies, exported; `main.ts` declares its own.
export class Base {
  x: i32 = 0;

  constructor(x: i32) {
    this.x = x * 10;
  }
}

export const ten = (): i32 => new Base(1).x;
