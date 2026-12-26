// `LIMIT` starts further into this file than `TOP` does into `main.ts`: the
// order rule compares two constants of one module only, and an imported module
// has run before its importer does.
export const LIMIT: i32 = 41

export const doubled = (n: i32): i32 => n * 2
