/**
 * The source behind `nish:string` (docs/wp56-flat-memory-generators.md §4).
 * It is no `std/` file, because a program may not import it by a library name
 * and none of its text is a program's to read: `discover` in
 * `src/driver/compilation.ts` answers it for the module's path.
 *
 * The four fields are C's `nish_builder` (`runtime/nish.h`), 24 bytes: the
 * block, the bytes in it, its capacity and the cell on the builder stack. The
 * two pointers are `i64`, so `Compact` references leave the layout alone. Each
 * function that calls itself is an intrinsic, whose body
 * `src/features/builder/emit.ts` writes. No private name here is one
 * `std/region.ts` has: a program that imports both would then have the two
 * qualified by their path from the entry (`qualifiesClashing`).
 *
 * `appendBytes` opens with its range check as a caller contract
 * (`src/contracts/caller.ts`), so a guard around the call proves it away and an
 * unguarded call is refused in the caller's file, not in this one.
 *
 * What each function means to a caller is documented once, in
 * `runtime/nish.d.ts`; the rules are docs/LANGUAGE.md, "Builders".
 */
export const BUILDER_TEXT: string = `export class Builder {
  private data: i64 = 0
  readonly length: i32 = 0
  private cap: i32 = 0
  private cell: i64 = 0

  reserve(bytes: i32): void {
    reserveIn(this, bytes)
  }

  append(text: string): void {
    appendTo(this, text)
  }

  appendBytes(bytes: readonly u8[], start: i32, end: i32): void {
    if (start < 0 || end < start || end > toI32(bytes.length)) {
      panic(\`slice out of range: [\${start}, \${end}) of length \${bytes.length}\`)
    }
    appendRange(this, bytes, start, end)
  }

  appendBuilder(other: Builder): void {
    appendOther(this, other)
  }

  toString(): string {
    return textOf(this)
  }

  clear(): void {
    clearIn(this)
  }
}

const openIn = (b: Builder): void => openIn(b)
const reserveIn = (b: Builder, bytes: i32): void => reserveIn(b, bytes)
const appendTo = (b: Builder, text: string): void => appendTo(b, text)
const appendRange = (b: Builder, bytes: readonly u8[], start: i32, end: i32): void => appendRange(b, bytes, start, end)
const appendOther = (b: Builder, other: Builder): void => appendOther(b, other)
const textOf = (b: Builder): string => textOf(b)
const clearIn = (b: Builder): void => clearIn(b)

export const builder = (): Builder => {
  const b = new Builder()
  openIn(b)
  return b
}
`
