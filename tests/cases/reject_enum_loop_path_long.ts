// The loop follows a path of any length, as the checker does. `tsc` refuses the
// comparison as TS2367.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
}

class P1 {
  h: H = new H();
}

class P2 {
  a: P1 = new P1();
}

class P3 {
  a: P2 = new P2();
}

class P4 {
  a: P3 = new P3();
}

class P5 {
  a: P4 = new P4();
}

class P6 {
  a: P5 = new P5();
}

class P7 {
  a: P6 = new P6();
}

class P8 {
  a: P7 = new P7();
}

class P9 {
  a: P8 = new P8();
}

const deep = (x: P9, n: i32): boolean => {
  x.a.a.a.a.a.a.a.a.h.k = Kind.A;
  let i = 0;
  while (i < n) {
    x.a.a.a.a.a.a.a.a.h.k = Kind.B;
    x.a.a.a.a.a.a.a.a.h.k = Kind.C;
    i++;
  }
  return x.a.a.a.a.a.a.a.a.h.k === Kind.B; // error: TS2367
};

export const main = (): void => {
  console.log(deep(new P9(), 2));
};
