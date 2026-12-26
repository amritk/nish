// The value of an assignment is a second name too.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  let qs: P[] = [];
  let rs: P[] = [];
  rs = (qs = ps);
  const r = ps[0];
  rs.push({ a: 2 });
  return r.a + qs.length;
};
