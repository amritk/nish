// WP99 S8: a generic body checked once per instantiation reports its write once.
declare let level: i32;

const put = <T>(value: T): T => {
  level = 3;
  return value;
};

export const main = (): i32 => {
  const a = put(toI32(1));
  const b = put(toI64(2));
  return a + toI32(b);
};
