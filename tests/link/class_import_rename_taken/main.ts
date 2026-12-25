// WP57 S3e: the local name is a declaration of this module, so a name the module
// already gives a class is refused.
import { Point as Own } from "./shapes"

class Own {
  y: i32 = 0
}

export const main = (): i32 => new Own().y
