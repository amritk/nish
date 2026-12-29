// NL2954: `flatMap` allocates one array an element and the joined one.
export const f = (xs: i32[]): i32[] => xs.flatMap((x) => [x, x])
