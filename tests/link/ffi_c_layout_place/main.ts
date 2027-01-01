// WP99 S6: the layout markers mean something only on a `declare class` and its
// fields, so each is refused anywhere else rather than read as nothing.
type Alias = CAt<i32, 8>
type Narrow = CBits<u32, 3>

interface Shape {
  a: CAt<i32, 8>
}

class Plain {
  packed: CPacked | null = null
}

const taken = (bits: CBits<u32, 3>): u32 => bits
const sized = (): CSized<8> | null => null
const aligned = (x: CAligned<8>): void => {}
const bare = (x: CAt): void => {}

// Only the whole type of a field is a place, so not the element of an array.
declare class Many {
  each: Record<integer<0, 3>, CAt<i32, 8>>
}

export const main = (): i32 => 0
