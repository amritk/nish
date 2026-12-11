// `writeFileSync` with a mode is refused on freestanding wasm32 as its byte form is.
export const save = (): boolean => writeFileSync("a", "x", 0o600).ok;
