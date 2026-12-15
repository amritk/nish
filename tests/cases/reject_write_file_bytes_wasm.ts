// `writeFileSync` of a `u8[]` opens a file, and freestanding wasm32 has no file to open.
export const save = (bytes: readonly u8[]): boolean => writeFileSync("a", bytes).ok;
