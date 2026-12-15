// `-9223372036854775808` is `i64`'s minimum wherever a body writes it: the
// digits read as 2^63, which wraps to the minimum already, and the minus that
// follows leaves it there, so no lowering path may negate it with a check. A
// field default, a case label and a default parameter each read it on their
// own path. As a shift count it is no constant (its negation would overflow):
// the count is masked at run time, to 0.
class Floor {
  least: i64 = -9223372036854775808
}

const name = (x: i64): string => {
  switch (x) {
    case -9223372036854775808:
      return "min";
    case 9223372036854775807:
      return "max";
    default:
      return "other";
  }
};

const orLeast = (x: i64 = -9223372036854775808): i64 => x;

export const sh = (x: i64): i64 => x << -9223372036854775808;

export const main = (): number => {
  const floor = new Floor();
  console.log(floor.least);
  console.log(name(floor.least));
  console.log(name(9223372036854775807));
  console.log(name(0));
  console.log(orLeast());
  console.log(orLeast(5));
  console.log(orLeast() === floor.least);
  console.log(sh(5));
  return 0;
};
