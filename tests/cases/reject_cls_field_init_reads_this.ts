// An initializer runs before the constructor body, when later fields are not
// yet stored, so it may not read `this`.
class Pair {
  first: i32[] = new Array<i32>(2);
  size: i32 = this.first.length;
}

export const main = (): i32 => new Pair().size;
