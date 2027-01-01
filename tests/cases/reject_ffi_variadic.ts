// The rest parameter of a `declare function` is C's `...`, whose arguments have
// types of their own, so it is written `...args: CVarArg[]`: a rest array of
// anything else is an array no C function reads. A rest `u8[]` is pinned on its
// own by `reject_ffi_buffer_rest`.
declare function printf(fmt: string, ...args: i32[]): i32;

export const main = (): i32 => 0;
