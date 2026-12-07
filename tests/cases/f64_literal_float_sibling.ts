// In i32 mode a literal takes a float operand's type whatever that operand's
// shape (a method call, a nested operator), and a float binding reaches
// through `+ - * / %` into arithmetic on literals alone, and a method call's
// return type is known to a literal of any type. Without the rule each
// line below is `Non-integer literal` or an i32 meeting an f64.
class Rng {
  state: f64 = 0.25;
  f64(): f64 {
    return this.state;
  }
  seed(): i64 {
    return toI64(41);
  }
}

class Particle {
  rng: Rng = new Rng();
  x: f64 = 0.0;
  spin(u: f64): f64 {
    const angle: f64 = 6.283185307179586 * this.rng.f64();
    this.x = 500 + 9000 * u;
    const half: f64 = this.rng.f64() * 2;
    return angle + half;
  }
}

export const main = (): i32 => {
  const p = new Particle();
  const u: f64 = 0.25;
  const turned = p.spin(u);
  const f: f64 = 0.1 + 0.2;
  const g: f32 = 0.5 * 2;
  const h: f64 = -(1 + 2) / 4;
  // A method call is a known type for an integer sibling too.
  const w = 1 === p.rng.seed();
  console.log(`${turned} ${p.x} ${f} ${g} ${h} ${w}`);
  return 0;
};
