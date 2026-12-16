// WP93 S1: a nullable function type is a union with `null`, not a function
// type, so a generic alias of one stays NL1054; the nullable form is written
// at the use, `Derive<C, T> | null`.
type Maybe<T> = ((x: T) => T) | null

export const main = (): i32 => 0
