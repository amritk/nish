// `qs` is a second name for the array a field of `this` holds.
interface P {
  a: i32;
}
class Bag {
  ps: P[] = [];

  read(): i32 {
    const first: P = { a: 1 };
    const next: P = { a: 2 };
    this.ps.push(first);
    const qs = this.ps;
    const r = qs[0];
    this.ps.push(next);
    return r.a;
  }
}

export const main = (): i32 => {
  return new Bag().read();
};
