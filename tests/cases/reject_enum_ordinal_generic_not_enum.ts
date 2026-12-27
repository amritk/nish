// A generic body is checked per instantiation, so the call that binds `K` to
// `string` is the one refused.
enum Side {
  Left,
  Right,
}

const place = <K>(key: K): i32 => enumOrdinal(key);

export const test = (): i32 => place(Side.Right) + place("right");
