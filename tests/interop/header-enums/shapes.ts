// WP99 S15: a second enum named `Kind`, which has a symbol of its own, so the
// header has to spell the two apart.
export enum Kind {
  Small = 1,
  Large,
}

export const isLarge = (kind: Kind): boolean => kind === Kind.Large

export enum NISH_A {
  Two = 2,
}

export const isOther = (other: NISH_A): boolean => other === NISH_A.Two
