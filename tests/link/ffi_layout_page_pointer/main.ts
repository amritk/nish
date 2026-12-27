// WP115 S2: `--emit-dts` with no `--target wasm32` lays a pointer out in eight
// bytes, and scripts/build.sh links the module for wasm32, whose C has four.
declare class Node {
  value: i32
  next: CPtr
}
declare function walk(first: Node): i32

export const first = (): i32 => walk(new Node())
