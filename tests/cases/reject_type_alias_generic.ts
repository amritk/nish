// A generic alias whose right-hand side is not a function type stays
// forbidden (NL1054): it only renames a type that already exists, so there is
// nothing for a type argument to apply to. WP18 §2; WP93 S1 lets only an
// alias of a function type take parameters.
type Box<T> = T[];

export const test = (): number => 0;
