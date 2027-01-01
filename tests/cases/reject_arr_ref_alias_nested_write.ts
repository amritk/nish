// A name assigned from a second name is a third name for the same array.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  let qs: P[] = [];
  let rs: P[] = [];
  qs = ps;
  rs = qs;
  const r = ps[0];
  rs.push({ a: 2 });
  return r.a + qs.length;
};
