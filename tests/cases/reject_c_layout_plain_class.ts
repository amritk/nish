// The layout markers describe a C struct. A class of the program's own is laid
// out by the compiler, so on one the name is an interface nobody declared.
class Plain implements CPacked {
  a: i32 = 0
}

export const main = (): i32 => new Plain().a
