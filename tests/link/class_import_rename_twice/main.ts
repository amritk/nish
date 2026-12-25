// WP57 S3e: two imports cannot give two types one local name.
import { Point as S, Size as S } from "./shapes"

const taken = (s: S): i32 => 0

export const main = (): i32 => taken(new S())
