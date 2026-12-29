const fibIter = (n: i32): i32 => {
  let a: i32 = 0;
  let b: i32 = 1;
  for (let i: i32 = 0; i < n; i++) {
    const t = a + b;
    a = b;
    b = t;
  }
  return a;
};

const fibRec = (n: i32): i32 => {
  if (n < 2) return n;
  return fibRec(n - 1) + fibRec(n - 2);
};

export const test = (): i32 => {
  return fibIter(20) + fibRec(15);
};
