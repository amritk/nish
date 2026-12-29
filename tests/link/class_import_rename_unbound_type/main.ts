// WP57 S3e: a rename does not bind the exported name, so `Point` and `Size` are
// not types in a module that wrote only `Point as P` and `Size as S`.
import { Point as P, Size as S } from "./shapes"

const taken = (p: P, s: S): i32 => p.x + s.w

const typed = (p: Point): i32 => 0

const sized = (s: Size): i32 => 0

export const main = (): i32 => taken(new P(), { w: 1 })
