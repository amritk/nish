// WP88 S1: a buffer call's window whose length is a local a guard pins,
// `len > buf.length - off` refused, on the same buffer, offset and length,
// with `0 <= off <= buf.length` and `len >= 0`. The guard leaves
// `off + len <= buf.length`, so the window `[off, off + len)` is in range
// and the call's check drops from the IR: the program builds under
// --deny-panics. `netRead` on a descriptor that was never opened answers
// EBADF (-9) without touching the buffer; `writeBytes` prints the window.
const read = (fd: i32, buf: u8[], off: i32, len: i32): i32 => {
  if (off < 0 || off > buf.length || len < 0 || len > buf.length - off) {
    return -1;
  }
  return netRead(fd, buf, off, len);
};

const show = (buf: u8[], off: i32, len: i32): void => {
  if (off < 0 || off > buf.length || len < 0) {
    return;
  }
  if (len > buf.length - off) {
    return;
  }
  writeBytes(buf, off, len);
};

export const main = (): number => {
  const b: u8[] = [104, 105, 32, 116, 104, 101, 114, 101, 10];
  console.log(read(-1, b, 3, 6));
  console.log(read(-1, b, 3, 7));
  show(b, 3, 6);
  show(b, 0, 10);
  return 0;
};
