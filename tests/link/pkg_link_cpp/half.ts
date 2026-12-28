declare function pkg_link_half(n: i32): i32
declare function pkg_link_length(n: i32): i32
declare function pkg_link_plain(n: i32): i32

/** Half of an even `n`, or -1: the C++ throws on an odd one and catches it. */
export const half = (n: i32): i32 => pkg_link_half(n)

export const greetingLength = (n: i32): i32 => pkg_link_length(n)

export const plain = (n: i32): i32 => pkg_link_plain(n)
