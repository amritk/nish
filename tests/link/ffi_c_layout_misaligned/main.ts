// WP99 S6: C reads a `Pair` through an address that is a multiple of four, and
// one nested in a packed struct may sit at any byte.
declare class Pair {
  a: i32
  b: i32
}

declare class Holder implements CPacked {
  tag: u8
  odd: Pair
}

declare class Outer {
  first: i32
  holder: Holder
}

declare class Even implements CPacked {
  tag: i32
  even: Pair
}

declare class Aligned implements CAligned<4> {
  tag: CAt<i32, 0>
  even: CAt<Pair, 4>
  copy: CAt<Pair, 14>
}

declare function use_pair(p: Pair | null): i32

// A function of the program, whose call below is refused for holding the field
// as a value, and not for where the field is.
const own = (p: Pair): i32 => p.a

export const main = (): i32 => {
  const outer = new Outer()
  use_pair(new Holder().odd)
  use_pair(outer.holder.odd)
  // A packed struct promises its own address nothing, wherever the field is.
  use_pair(new Even().even)
  use_pair(new Aligned().copy)
  // These hold: the offset and the outer struct are both multiples of four.
  use_pair(new Aligned().even)
  own(new Holder().odd)
  // A name that means nothing is one mistake, not two.
  use_pair(missing)
  return use_pair(null)
}
