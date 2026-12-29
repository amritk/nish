// WP57 S3e: a class that is not generic cannot implement an imported interface,
// and a rename does not change that.
import { Size as S } from "./shapes"

class Sheet implements S {
  w: i32 = 0
}

export const main = (): i32 => new Sheet().w
