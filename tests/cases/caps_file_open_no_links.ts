// `fileOpenNoLinks` needs `fs.read`, as `fileOpen` does, and `fileMtime` needs
// `clock`, as `statMtimeSync` does: what it answers is a time.
export const openPlain = (path: string): Result<i32, i32> => fileOpenNoLinks(path);

export const timeOf = (fd: i32): Result<f64, i32> => fileMtime(fd);

export const main = (): i32 => {
  const fd = openPlain("").unwrapOr(-1);
  console.log(`${fd} ${timeOf(fd).ok}`);
  return 0;
};
