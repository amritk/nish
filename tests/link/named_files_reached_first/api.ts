// Named second, and loaded second: `main.ts` is the file this one imports.
import { twice } from "./main"

export const quad = (n: f64): f64 => twice(twice(n))
