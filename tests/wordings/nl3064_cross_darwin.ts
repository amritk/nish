// NL3064: a macOS binary is linked on macOS against its SDK, so `--link --target`
// a darwin triple is refused on a Linux host.
export const main = (): number => 0;
