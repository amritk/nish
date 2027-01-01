// One type argument in a generic body is checked once per instance, and each
// instance's own bad variant is reported: printing a refusal once (#800) is once
// per variant, not once per place.
enum Kind {
  A,
  B,
}

class Good {
  readonly kind: Kind.A = Kind.A;
}

class First {
  x: i32 = 0;
}

class Second {
  y: i32 = 0;
}

const hold = <T>(x: T): void => {
  const v: Good | T | null = null;
};

export const main = (): void => {
  hold(new First());
  hold(new Second());
};
