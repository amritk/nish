// The assignment makes `box.ps` a second name for `ps`.
interface P {
  a: i32;
}
interface Box {
  ps: P[];
}

const read = (box: Box): i32 => {
  const ps: P[] = [{ a: 1 }];
  box.ps = ps;
  const r = ps[0];
  const next: P = { a: 2 };
  box.ps.push(next);
  return r.a;
};

export const main = (): i32 => {
  const ps: P[] = [];
  const box: Box = { ps: ps };
  return read(box);
};
