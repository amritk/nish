// WP57 S3e: an interface may be renamed on import. An object literal typed by the
// local name is the exporter's interface, and crosses into its module as one.
import { area, Size as Extent, square } from "./shapes"

const grown = (e: Extent): Extent => ({ w: e.w + 1, h: e.h + 2 })

export const main = (): i32 => {
  const e: Extent = { w: 4, h: 5 }
  const sides: Extent[] = [grown(e), square(1)]
  return area(sides[0]) + sides[1].w
}
