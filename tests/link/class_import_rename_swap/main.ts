// WP57 S3e: two classes imported under each other's name. The type written as
// `Foot` is resolved before the import is bound, and is the exporter's `Metre`.
import { Foot as Metre, Metre as Foot, metres } from "./shapes"

const readFoot = (f: Foot): i32 => f.n
const readMetre = (m: Metre): string => `${m.label} ${m.n}`

export const main = (): i32 => {
  console.log(`${readFoot(new Foot())} ${metres(new Foot())} ${readMetre(new Metre())}`)
  return 0
}
