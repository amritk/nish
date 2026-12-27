// `orReturn` hands back the array the result holds.
interface P {
  a: i32;
}

enum Code {
  Load = "LOAD",
}

const make = (): Result<P[], string> => {
  const ps: P[] = [{ a: 1 }];
  return Ok(ps);
};

const read = (): Result<i32, string> => {
  const res = make();
  const qs = res.orReturn();
  if (res.isErr()) {
    return Ok(1);
  }
  const r = res.value[0];
  qs.push({ a: 2 });
  return Ok(r.a);
};

export const main = (): i32 => {
  return read().unwrapOr(1);
};
