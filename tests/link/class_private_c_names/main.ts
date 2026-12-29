// The C header spells `%struct.a$.Node`, `./a`'s private `Node`, and
// `%struct.a$$Node`, `a<Node>` over the exported `Node`, as two structs. They
// were one C name while every separator collapsed (WP57 S3d;
// `tests/run.js`, "private pair header").
import { a, nodeOfA } from "./a"

export class Node {
  label: string = "root"
}

export const wrapped = (): a<Node> => new a<Node>(new Node())

export const main = (): i32 => nodeOfA().value + toI32(wrapped().held.label.length)
