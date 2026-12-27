// WP99 S25: an array is a C variable like any other, and a wasm32 module links
// none.
declare const table: CAddress

export const main = (): i32 => {
  return table === null ? 1 : 0
}
