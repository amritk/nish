// NL9023: `filter(...).length` builds an array of the matches only to count them.
export const countBig = (xs: i32[]): i32 => xs.filter((x) => x > 2).length;
