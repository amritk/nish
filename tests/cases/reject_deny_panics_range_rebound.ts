// --deny-panics keeps the check of a range whose start is assigned after its
// guard: the guard on the old `start` proves nothing about the new one.
export const pick = (buf: u8[], k: i32): string => {
  let start = k;
  if (start >= 0 && start <= buf.length) {
    start = 9;
    return String.fromBytes(buf, start, buf.length);
  }
  return "";
};
