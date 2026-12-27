// A destructured field is a second name for the array the field holds.
interface P {
  a: i32;
}
interface Box {
  ps: P[];
}

const read = (box: Box): i32 => {
  const { ps } = box;
  const r = box.ps[0];
  ps.push({ a: 2 });
  return r.a;
};

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const box: Box = { ps: ps };
  return read(box);
};
