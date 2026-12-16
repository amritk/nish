// WP93 S1: a generic alias that names one type parameter twice is NL2302, as
// a generic function's list is, even though nothing uses the alias.
type Pair<T, T> = (x: T) => T

export const main = (): i32 => 0
