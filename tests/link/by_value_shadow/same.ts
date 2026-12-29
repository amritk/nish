// A generic alias named `ByValue`, in a C signature: `ByValue<CPtr>` is the
// callback the alias says and not a struct passed by value.
type ByValue<T> = (key: T, entry: T) => i32

declare function bsearch(
  key: CPtr | null,
  base: CPtr | null,
  count: u64,
  size: u64,
  compare: ByValue<CPtr>
): CPtr | null

const same = (key: CPtr, entry: CPtr): i32 => 0

/** Whether nothing is found among no entries. */
export const foundNone = (): boolean => bsearch(null, null, 0, 1, same) === null
