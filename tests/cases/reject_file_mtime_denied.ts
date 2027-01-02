// `fileMtime` tells the time a file was written, so it is `clock` as
// `statMtimeSync` is: a policy that grants `fs.read` alone refuses it (NL2459).
export const main = (): i32 => (fileMtime(0).isOk() ? 1 : 0);
