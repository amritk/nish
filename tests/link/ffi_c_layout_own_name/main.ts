// WP99 S6: a module's own `CPacked` or `CAt` is its own, also on a `declare
// class`, so each is judged as the interface it is and not as the marker.
interface CPacked {
  n: i32
}

interface CAt {
  n: i32
}

declare class Marked implements CPacked {
  a: i32
}

declare class Placed {
  a: CAt<i32, 8>
}

export const main = (): i32 => 0
