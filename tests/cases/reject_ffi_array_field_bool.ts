// A fixed-length array field of `boolean` is refused: C's `bool` has no layout
// the language fixes, so `cArrayElementPointer` in `src/codegen/arrays.ts`,
// which loads and stores an element as its own LLVM type, never sees one (#3490).
declare class Flags {
  bits: Record<integer<0, 3>, boolean>;
}

export const main = (): i32 => {
  return 0;
};
