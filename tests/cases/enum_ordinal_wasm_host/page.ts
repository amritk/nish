// The host module of tests/cases/enum_ordinal_wasm_host: a function whose
// result is a dense enum, which a page can answer with any number.

export enum Mode {
  Off,
  On,
  Auto,
}

export function mode(level: u8): Mode {
  return Mode.Off
}
