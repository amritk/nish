// A union of more than 32 variants compiles where `tsc` accepts it: a variant past
// the 32nd that reaches the end of the loop is one the variable may hold.
enum Tag {
  None,
  T0,
  T1,
  T2,
  T3,
  T4,
  T5,
  T6,
  T7,
  T8,
  T9,
  T10,
  T11,
  T12,
  T13,
  T14,
  T15,
  T16,
  T17,
  T18,
  T19,
  T20,
  T21,
  T22,
  T23,
  T24,
  T25,
  T26,
  T27,
  T28,
  T29,
  T30,
  T31,
  T32,
  T33,
}

interface V0 {
  readonly kind: Tag.T0;
}
interface V1 {
  readonly kind: Tag.T1;
}
interface V2 {
  readonly kind: Tag.T2;
}
interface V3 {
  readonly kind: Tag.T3;
}
interface V4 {
  readonly kind: Tag.T4;
}
interface V5 {
  readonly kind: Tag.T5;
}
interface V6 {
  readonly kind: Tag.T6;
}
interface V7 {
  readonly kind: Tag.T7;
}
interface V8 {
  readonly kind: Tag.T8;
}
interface V9 {
  readonly kind: Tag.T9;
}
interface V10 {
  readonly kind: Tag.T10;
}
interface V11 {
  readonly kind: Tag.T11;
}
interface V12 {
  readonly kind: Tag.T12;
}
interface V13 {
  readonly kind: Tag.T13;
}
interface V14 {
  readonly kind: Tag.T14;
}
interface V15 {
  readonly kind: Tag.T15;
}
interface V16 {
  readonly kind: Tag.T16;
}
interface V17 {
  readonly kind: Tag.T17;
}
interface V18 {
  readonly kind: Tag.T18;
}
interface V19 {
  readonly kind: Tag.T19;
}
interface V20 {
  readonly kind: Tag.T20;
}
interface V21 {
  readonly kind: Tag.T21;
}
interface V22 {
  readonly kind: Tag.T22;
}
interface V23 {
  readonly kind: Tag.T23;
}
interface V24 {
  readonly kind: Tag.T24;
}
interface V25 {
  readonly kind: Tag.T25;
}
interface V26 {
  readonly kind: Tag.T26;
}
interface V27 {
  readonly kind: Tag.T27;
}
interface V28 {
  readonly kind: Tag.T28;
}
interface V29 {
  readonly kind: Tag.T29;
}
interface V30 {
  readonly kind: Tag.T30;
}
interface V31 {
  readonly kind: Tag.T31;
}
interface V32 {
  readonly kind: Tag.T32;
}
interface V33 {
  readonly kind: Tag.T33;
}
type Wide = V0 | V1 | V2 | V3 | V4 | V5 | V6 | V7 | V8 | V9 | V10 | V11 | V12 | V13 | V14 | V15 | V16 | V17 | V18 | V19 | V20 | V21 | V22 | V23 | V24 | V25 | V26 | V27 | V28 | V29 | V30 | V31 | V32 | V33;

const make = (n: i32): Wide => {
  if (n === 0) {
    const v1: V1 = { kind: Tag.T1 };
    return v1;
  }
  if (n === 1) {
    const v33: V33 = { kind: Tag.T33 };
    return v33;
  }
  const last: V32 = { kind: Tag.T32 };
  return last;
};

const f = (n: i32): i32 => {
  let u: Wide = make(0);
  let i = 0;
  let seen = 0;
  while (u.kind !== Tag.T32) {
    if (u.kind === Tag.T33) {
      seen++;
    }
    if (i === n) {
      break;
    }
    i++;
    u = make(i);
  }
  return u.kind === Tag.T33 ? seen + 10 : seen;
};

export const main = (): void => {
  console.log(f(1));
  console.log(f(5));
};
