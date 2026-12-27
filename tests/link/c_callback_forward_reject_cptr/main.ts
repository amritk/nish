// WP66 S6: a function that takes a `CPtr` is only for C to call. One that Nish
// calls is refused when a generic function's body is what calls it, too.
declare function mk(): CPtr

const h = <T>(p: CPtr, x: T): T => x

const g = <T>(x: T): T => h(mk(), x)

const f = <T>(x: T): T => g(x)

export const main = (): i32 => f(1)
