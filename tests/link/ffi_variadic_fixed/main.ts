// WP99 S7: a variadic function of the C library declared with a fixed arity.
// Apple's arm64 ABI passes variable arguments on the stack, so each of these
// links and hands C garbage there. The last two are variadic, with the wrong
// number of parameters before the `...`.
declare function printf(fmt: string, value: i32): i32
declare function open(path: string, flags: i32): i32
declare function snprintf(dst: u8[], size: u64, fmt: string, value: f64): i32
declare function fcntl(fd: i32, ...args: CVarArg[]): i32
declare function ioctl(fd: i32, request: u64, value: i32, ...args: CVarArg[]): i32

export const main = (): i32 => printf("%d\n", 1)
