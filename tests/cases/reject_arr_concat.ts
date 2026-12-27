// NL2953: `concat` allocates a third array on every call.
export const f = (xs: i32[], ys: i32[]): i32[] => xs.concat(ys)
