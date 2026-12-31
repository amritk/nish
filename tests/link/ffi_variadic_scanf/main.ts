// WP99 S7: `scanf` writes through every argument after its format, and a
// `string` is memory Nish never lets C write, so each is a `CPtr`.
declare function sscanf(text: string, format: string, ...args: CVarArg[]): i32
declare function scan(format: CFormat<"scanf">, ...args: CVarArg[]): i32

const read = (word: string, count: i32): i32 => sscanf("ada 36", "%s %d", word, count)

export const main = (): i32 => read("", 0) + scan("%s", "ada")
