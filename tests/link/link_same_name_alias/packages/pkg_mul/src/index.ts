declare function link_same_alias_mul(a: i32, b: i32): i32

export const mul = (a: i32, b: i32): i32 => {
  return link_same_alias_mul(a, b)
};
