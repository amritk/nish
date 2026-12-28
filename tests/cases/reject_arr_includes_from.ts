// NL2955: `includes` takes no start index; the loop that starts there says it.
export const f = (xs: i32[]): boolean => xs.includes(1, 2)
