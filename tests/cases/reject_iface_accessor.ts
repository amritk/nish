// An accessor signature in an interface is refused (NL2904): an interface
// method is a plain signature, which a class that implements it defines. `get` and `set` are still an interface's field
// names wherever a name can stand (`tests/parser/names-bindings.ts`).
export interface Sized {
  get: i32;
  get size(): i32;
  set size(n);
}
