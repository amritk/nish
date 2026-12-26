// `qs` is a second name for the array a field holds.
interface P {
  a: i32;
}
interface Box {
  ps: P[];
}

const read = (box: Box): i32 => {
  const qs = box.ps;
  const r = box.ps[0];
  qs.push({ a: 2 });
  return r.a;
};

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const box: Box = { ps: ps };
  return read(box);
};
