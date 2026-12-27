// NL2952: `includes` takes no start index; `indexOf` does.
export const f = (s: string): boolean => s.includes("a", 1)
