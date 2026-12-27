const changelog = "`?.` chain that ends in an array callback method"

const cases = [
  "tests/cases/arr_find_boxed.ts",
  "tests/cases/arr_reduce_start.ts",
  "tests/cases/optional_chain_array_method.ts",
]

export const declared = cases.map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "a case new in this change: it calls `reduce` or `find` on an array, which the reference refuses",
}))
