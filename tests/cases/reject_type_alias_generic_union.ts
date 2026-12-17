// WP93 S1: only an alias whose right-hand side is a function type may be
// generic. A union of two function types is a union, not a function type, so
// it stays NL1054.
type Either<T> = ((x: T) => T) | ((x: T) => i32)

export const main = (): i32 => 0
