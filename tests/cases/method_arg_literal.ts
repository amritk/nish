// A numeric literal passed to a method takes the parameter's type, as one
// passed to a function or a constructor does: in i32 mode `0.25` and `1` reach
// an f64 parameter as doubles, `5000000000` an i64 one and `200` a u8 one, and
// a Map's `get` takes its key type for a literal key.
class Probe {
  v: f64 = 0.0;
  b: i64 = 0;
  f: f32 = 0.0;
  u: u8 = 0;
  set(x: f64): void {
    this.v = this.v + x;
  }
  fl(x: f32): void {
    this.f = x;
  }
  big(x: i64): void {
    this.b = x;
  }
  byte(x: u8): void {
    this.u = x;
  }
}

export const main = (): i32 => {
  const p = new Probe();
  p.set(0.25);
  p.set(-0.5);
  p.set(1);
  p.fl(0.5);
  p.big(5000000000);
  p.byte(200);
  const m = new Map<i64, i32>();
  m.set(p.b, 7);
  const hit = m.get(5000000000) ?? 0;
  const miss = m.get(1) ?? -1;
  console.log(`${p.v} ${p.f} ${p.b} ${p.u} ${hit} ${miss}`);
  return 0;
};
