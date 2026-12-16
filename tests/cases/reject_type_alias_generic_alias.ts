// WP93 S1: a generic alias whose right-hand side names another generic alias
// is a type reference, not a function type, so it stays NL1054 even though
// what it names is a function type.
type Derive<C, T> = (ctx: C) => T
type Same<T> = Derive<T, T>

export const main = (): i32 => 0
