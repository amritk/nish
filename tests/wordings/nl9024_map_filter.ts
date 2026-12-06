// NL9024: `map(...).filter(...)` builds an intermediate array that `filter`
// walks once and drops.
export const doubledBig = (xs: i32[]): i32[] => xs.map((x) => x * 2).filter((x) => x > 4);
