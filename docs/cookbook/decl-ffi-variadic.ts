declare function printf(format: string, ...args: CVarArg[]): i32
declare function fcntl(fd: i32, cmd: i32, ...args: CVarArg[]): i32

export const report = (done: i32, share: f64): i32 => printf("%d files, %.1f\n", done, share)
export const byte = (b: u8): i32 => printf("%02x", b)
export const flags = (fd: i32): i32 => fcntl(fd, 3)
