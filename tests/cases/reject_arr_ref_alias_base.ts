// `other` and `box` are one object, so `other.ps` and `box.ps` are one array.
interface P {
  a: i32;
}
interface Box {
  ps: P[];
}

const read = (box: Box): i32 => {
  const other = box;
  const r = box.ps[0];
  const next: P = { a: 2 };
  other.ps.push(next);
  return r.a;
};

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const box: Box = { ps: ps };
  return read(box);
};
