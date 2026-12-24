// #174 inside a package: the package's two modules each keep a private `Base`
// with a constructor. WP57 S3d qualifies both under the package's prefix, which
// is written once: `%struct.shapes.index$.Base` and `%struct.shapes.other$.Base`.
import { make } from "./node_modules/shapes/index";

export const main = (): i32 => make();
