// `createFileSync` is refused on freestanding wasm32 as `writeFileSync` with a mode is.
export const lock = (): boolean => createFileSync("a.lock", "", 0o600).ok;
