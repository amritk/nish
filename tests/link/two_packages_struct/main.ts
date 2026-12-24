// Two packages each keep a private `Node`, with different fields. One
// `%struct.<name>` for the whole program refused the pair; WP57 S3d qualifies
// each by its package and module, so neither layout stands in for the other.
import { first } from "./node_modules/pkg_a/index";
import { second } from "./node_modules/pkg_b/index";

export const main = (): i32 => first() + second();
