// WP67 S2: only `withTime` reads the wall clock. A program that builds,
// wraps, annotates and queries `Failure`s without it holds no capability:
// the report names no `clock`, here, in `query.ts` or in `std/failure.ts`.
import { annotate, DbError, holds } from "./query.ts"

export const main = (): i32 => (holds(annotate(new DbError())) ? 0 : 1)
