declare function pkg_link_add(a: i32, b: i32): i32

export const add = (a: i32, b: i32): i32 => {
  return pkg_link_add(a, b)
};
